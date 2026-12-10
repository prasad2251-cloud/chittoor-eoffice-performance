/* ============================================================
   CHITTOOR POLICE E-OFFICE — EXCEL UPLOAD
   Supports the supplied AP E-Office "FILE SUMMARY REPORT"
   (Excel 2003 SpreadsheetML saved with .xls extension), plus
   ordinary .xlsx/.xls/.csv workbooks through SheetJS.
   Uploaded data stays in this browser tab/session only.
   ============================================================ */
(function () {
  "use strict";
  const input = document.getElementById("eofficeExcel");
  const status = document.getElementById("uploadStatus");
  if (!input || !status) return;

  const num = value => {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    const n = Number(String(value ?? "").replace(/[,₹\s]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const clean = value => String(value ?? "").replace(/\s+/g, " ").trim();
  const say = (message, kind) => {
    status.textContent = message;
    status.className = "upload-status" + (kind ? " " + kind : "");
  };
  const weightedAverage = t => {
    const buckets = [
      ["pendency_0_7_days", 3.5],
      ["pendency_8_15_days", 11.5],
      ["pendency_16_30_days", 23],
      ["pendency_31_60_days", 45],
      ["pendency_over_60_days", 75]
    ];
    const count = buckets.reduce((sum, [key]) => sum + num(t[key]), 0);
    return count ? buckets.reduce((sum, [key, midpoint]) =>
      sum + num(t[key]) * midpoint, 0) / count : 0;
  };

  function localAttr(node, name) {
    for (const attr of Array.from(node.attributes || [])) {
      if (attr.localName === name || attr.name === name || attr.name.endsWith(":" + name)) return attr.value;
    }
    return null;
  }
  function xmlRows(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) {
      throw new Error("The selected XML-based Excel report could not be read.");
    }
    const sheets = Array.from(doc.getElementsByTagNameNS("*", "Worksheet"));
    if (!sheets.length) throw new Error("This is not the expected Excel FILE SUMMARY REPORT format.");
    const table = sheets[0].getElementsByTagNameNS("*", "Table")[0];
    if (!table) throw new Error("The Excel worksheet table was not found.");
    const rows = Array.from(table.getElementsByTagNameNS("*", "Row"));
    return rows.map(row => {
      const result = {};
      let col = 1;
      const cells = Array.from(row.children).filter(el => el.localName === "Cell");
      cells.forEach(cell => {
        const index = localAttr(cell, "Index");
        if (index) col = Number(index);
        const data = Array.from(cell.children).find(el => el.localName === "Data");
        result[col] = data ? clean(data.textContent) : "";
        col += Number(localAttr(cell, "MergeAcross") || 0) + 1;
      });
      return result;
    });
  }
  function responseDays(value) {
    const text = clean(value).toLowerCase();
    const m = text.match(/(?:(\d+)\s*days?)?\s*(\d{1,2}):(\d{2}):(\d{2})/);
    if (m) return (Number(m[1] || 0) + Number(m[2]) / 24 + Number(m[3]) / 1440 + Number(m[4]) / 86400);
    return num(text);
  }

  function fromSpreadsheetML(xmlText, fileName) {
    const rows = xmlRows(xmlText);
    const periodRow = rows.find(r => clean(r[1]).toLowerCase().startsWith("period"));
    const reportingPeriod = periodRow ? clean(periodRow[4] || periodRow[2]) : "";

    // AP E-Office FILE DISPOSAL TIME TAKEN REPORT (DESIGNATION WISE)
    // Columns: S.No, Designation, Employee Name, Section, Opening Inbox+Created,
    // Opening Parked, Created, Received, UnParked, Disposed A, Parked B, Total C, Avg response.
    const employeeRows = rows.filter(r => /^\d+$/.test(clean(r[1])) && clean(r[3]) && clean(r[5]));
    if (employeeRows.length) {
      const allRecords = employeeRows.map(row => {
        const section = clean(row[5]);
        const inactive = /^\s*#/.test(section);
        const avgResponseText = clean(row[18]);
        const openingInbox = num(row[7]);
        const openingParked = num(row[9]);
        const disposedA = num(row[14]);
        const disposedB = num(row[15]);
        const disposedC = num(row[16]);
        return {
          serial_no: clean(row[1]),
          designation: clean(row[2]),
          employee: clean(row[3]),
          unit_designation: section.replace(/^\s*#\s*/, "").trim(),
          section_original: section,
          opening_balance: openingInbox + openingParked,
          opening_inbox_created: openingInbox,
          opening_parked_only: openingParked,
          created: num(row[10]),
          received: num(row[11]),
          unparked: num(row[13]),
          disposed_closed: disposedA,
          disposed_forwarded: 0,
          disposed_total: disposedC || (disposedA + disposedB),
          parked: disposedB,
          merged: 0,
          total_pendency: 0,
          pendency_0_7_days: 0,
          pendency_8_15_days: 0,
          pendency_16_30_days: 0,
          pendency_31_60_days: 0,
          pendency_over_60_days: 0,
          average_pending_days: responseDays(avgResponseText),
          average_response_time: avgResponseText,
          inactive,
          __employeeReport: true
        };
      });
      const records = allRecords.filter(r => !r.inactive);
      const inactive_records = allRecords.filter(r => r.inactive);
      if (!records.length) throw new Error("No active employee records were found. Check the Section column.");
      const sumKeys = ["opening_balance", "created", "received", "unparked", "disposed_closed", "disposed_total", "parked"];
      const district_total = {};
      sumKeys.forEach(key => district_total[key] = records.reduce((sum, r) => sum + num(r[key]), 0));
      district_total.disposed_forwarded = 0;
      district_total.merged = 0;
      district_total.total_pendency = 0; // Not supplied in this source report.
      district_total.average_pending_days = records.reduce((sum, r) => sum + num(r.average_pending_days), 0) / records.length;
      return {
        report_type: "employee-designation-report",
        record_granularity: "Employee / Designation / Section",
        reporting_period: reportingPeriod || ("Uploaded: " + new Date().toLocaleDateString("en-IN")),
        record_count: records.length,
        inactive_count: inactive_records.length,
        inactive_records,
        district_total,
        records,
        source_file: fileName
      };
    }

    // Compatibility fallback for the earlier section-summary Excel format.
    const records = [];
    let totalRow = null;
    rows.forEach(row => {
      const serial = clean(row[1]);
      const section = clean(row[2]);
      if (/^total$/i.test(serial)) { totalRow = row; return; }
      if (!/^\d+$/.test(serial) || !section) return;
      records.push({ employee: "Section Summary", unit_designation: section,
        opening_balance: num(row[5]), created: num(row[6]), received: num(row[11]),
        disposed_closed: num(row[11]), disposed_forwarded: num(row[13]), disposed_total: num(row[15]),
        parked: num(row[16]), merged: num(row[17]), pendency_0_7_days: num(row[18]),
        pendency_8_15_days: num(row[19]), pendency_16_30_days: num(row[20]),
        pendency_31_60_days: num(row[21]), pendency_over_60_days: num(row[22]),
        total_pendency: num(row[23]), average_pending_days: num(row[24]), __reportSectionSummary: true });
    });
    if (!records.length) throw new Error("Could not identify employee rows or section summary rows in this Excel report.");
    const keys = ["opening_balance","created","received","disposed_closed","disposed_forwarded","disposed_total","parked","merged","pendency_0_7_days","pendency_8_15_days","pendency_16_30_days","pendency_31_60_days","pendency_over_60_days","total_pendency"];
    const district_total = {};
    keys.forEach(k => district_total[k] = records.reduce((a,r) => a + num(r[k]), 0));
    district_total.average_pending_days = weightedAverage(district_total);
    return { report_type:"section-summary", record_granularity:"Section / Unit", reporting_period:reportingPeriod || ("Uploaded: " + new Date().toLocaleDateString("en-IN")), record_count:records.length, district_total, records, source_file:fileName };
  }

  const normalize = s => clean(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  function fromSheetJs(buffer, fileName) {
    if (!window.XLSX) throw new Error("Excel reader library did not load. Check internet access and refresh the page.");
    const wb = XLSX.read(buffer, { type: "array", cellDates: true });
    if (!wb.SheetNames.length) throw new Error("The workbook has no worksheets.");
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
    if (!rows.length) throw new Error("No data rows were found in the first worksheet.");
    const headers = Object.keys(rows[0]);
    const find = names => headers.find(h => names.includes(normalize(h)));
    const cols = {
      employee: find(["employee","employee name","name","officer name","staff name"]),
      unit_designation: find(["unit designation","unit","police station","station","designation","office","section","organisation","organization"]),
      opening_balance: find(["opening balance","opening","balance at start"]),
      created: find(["created","files created","created files"]),
      received: find(["received","files received"]),
      disposed_closed: find(["disposed closed","closed","files closed"]),
      disposed_forwarded: find(["disposed forwarded","forwarded","files forwarded"]),
      disposed_total: find(["disposed total","total disposed","disposed"]),
      parked: find(["parked","files parked"]),
      merged: find(["merged","files merged"]),
      pendency_0_7_days: find(["0 7 days","0 7","0 to 7 days"]),
      pendency_8_15_days: find(["8 15 days","8 15","8 to 15 days"]),
      pendency_16_30_days: find(["16 30 days","16 30","16 to 30 days"]),
      pendency_31_60_days: find(["31 60 days","31 60","31 to 60 days"]),
      pendency_over_60_days: find(["over 60 days","above 60 days","more than 60 days","60 days"]),
      total_pendency: find(["total pendency","total pending","pendency"]),
      average_pending_days: find(["average pending days","avg pending days","average days","avg days"])
    };
    if (!cols.employee && !cols.unit_designation) {
      throw new Error("Could not identify employee or section/unit headings in this workbook.");
    }
    const records = rows.map(row => {
      const unit = clean(cols.unit_designation ? row[cols.unit_designation] : "");
      const employee = clean(cols.employee ? row[cols.employee] : "") || "Section Summary";
      const r = { employee, unit_designation: unit || employee };
      Object.keys(cols).forEach(key => {
        if (key !== "employee" && key !== "unit_designation") r[key] = num(cols[key] ? row[cols[key]] : 0);
      });
      if (!r.disposed_total) r.disposed_total = r.disposed_closed + r.disposed_forwarded;
      if (!r.total_pendency) r.total_pendency = r.pendency_0_7_days + r.pendency_8_15_days +
        r.pendency_16_30_days + r.pendency_31_60_days + r.pendency_over_60_days;
      return r;
    }).filter(r => r.unit_designation && !/^total|grand total|district total$/i.test(r.unit_designation));
    if (!records.length) throw new Error("No usable section/unit records were found.");
    const keys = ["opening_balance","created","received","disposed_closed","disposed_forwarded","disposed_total","parked","merged","pendency_0_7_days","pendency_8_15_days","pendency_16_30_days","pendency_31_60_days","pendency_over_60_days","total_pendency"];
    const district_total = {};
    keys.forEach(k => district_total[k] = records.reduce((a,r) => a + num(r[k]), 0));
    district_total.average_pending_days = weightedAverage(district_total);
    return {
      report_type: "standard",
      reporting_period: "Uploaded: " + new Date().toLocaleDateString("en-IN"),
      record_count: records.length, district_total, records, source_file: fileName
    };
  }

  input.addEventListener("change", async function () {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      say("Reading " + file.name + " ...");
      const buffer = await file.arrayBuffer();
      const prefix = new TextDecoder("utf-8").decode(buffer.slice(0, Math.min(buffer.byteLength, 1200)));
      let data;
      if (/SpreadsheetML|schemas-microsoft-com:office:spreadsheet|<Workbook/i.test(prefix)) {
        data = fromSpreadsheetML(new TextDecoder("utf-8").decode(buffer), file.name);
      } else {
        data = fromSheetJs(buffer, file.name);
      }
      if (typeof window.setUploadedEofficeData !== "function") {
        throw new Error("Dashboard upload bridge is missing. Please deploy the updated script.js.");
      }
      window.setUploadedEofficeData(data);
      const detail = data.report_type === "employee-designation-report"
        ? " active employees; excluded " + data.inactive_count + " inactive (# Section) records"
        : data.report_type === "section-summary" ? " section/unit records" : " records";
      say("✓ " + file.name + " loaded successfully: " + data.records.length + detail +
        ". Dashboard figures refreshed. This browser-only upload is temporary; central storage is required to share it with all users and retain it after refresh.", "success");
    } catch (error) {
      console.error("E-Office upload error:", error);
      say("Upload failed: " + error.message, "error");
    }
  });
})();
