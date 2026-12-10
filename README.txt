CHITTOOR POLICE — E-OFFICE DASHBOARD WITH EXCEL UPLOAD (V3)

PACKAGE FILES
- index.html
- style.css
- script.js
- layout-fix.js
- upload.js

V3 CHANGE
- Added a separate AS ON date beside the Reporting Period in the blue header.
- AS ON date uses the visitor's device local date in DD-MM-YYYY format.
- It refreshes immediately on page load and every minute, so it updates after midnight even if the page remains open.
- Reporting Period continues to come from the uploaded Excel report or existing data.json.

EXCEL UPLOAD FEATURES
1. Upload panel supports .xls, .xlsx and .csv files.
2. Parses the supplied AP E-Office FILE SUMMARY REPORT format (Excel 2003 SpreadsheetML saved with .xls extension) directly.
3. Maps section/unit, opening balance, created, received, closed, forwarded, total disposed, parked, merged, pendency age buckets, total pendency and average pending days.
4. Refreshes dashboard cards, rankings, performance, trends, detail table, reports and grouped section/unit view.
5. The supplied report contains section/unit summaries, not individual employee names. The dashboard therefore labels these as section/unit summary records.

GITHUB PAGES DEPLOYMENT
1. Keep a backup of the current repository files.
2. Replace the existing index.html, style.css, script.js and layout-fix.js with the files in this ZIP.
3. Add/replace upload.js in the same repository folder as index.html.
4. Keep existing assets and pages such as 2222.png, 3333.png, 4444.png, data.json, subdivision.html, subdivision_data.json and quicklinks.html.
5. Commit the changes.
6. Open the GitHub Pages dashboard and press Ctrl+F5.
7. Click Choose Excel File and select the latest E-Office report.

IMPORTANT LIMITATIONS
- The selected Excel workbook is processed in the browser only. It is not permanently stored on GitHub or shared with other users.
- After reopening the dashboard, select/upload the latest Excel report again.
- Permanent shared uploads and user login require a backend/database and authenticated upload service; GitHub Pages alone is static hosting.
- Standard .xlsx/.csv workbook reading uses the SheetJS CDN and therefore needs internet access. The supplied XML-based .xls report is parsed directly in the browser.
- The AS ON date follows each visitor's computer/device local date and time settings.


V4 EMPLOYEE REPORT UPDATE
-------------------------
Supports the supplied AP E-Office FILE DISPOSAL TIME TAKEN REPORT (DESIGNATION WISE) in Excel 2003 SpreadsheetML .xls format.
The upload reads S.No, Designation, Employee Name, Section, opening balances, files created/received/unparked, disposal columns A/B/C and average response time.
INACTIVE RULE: any employee whose Section field begins with # is marked inactive and excluded from active dashboard records, rankings, totals and charts. The inactive rows are retained in the in-memory upload object as inactive_records; the original Excel file is not modified.

IMPORTANT DATA SHARING LIMITATION
This package processes the Excel file in the browser. It does not yet save the upload to a central database. After browser refresh/reopen, GitHub Pages will load data.json again. To make one admin upload visible to every user persistently, a server-side backend (for example, a deployed Google Apps Script web app with restricted admin access and shared read access) must be configured and deployed. Do not put admin passwords or private credentials in these public GitHub files.

LATEST DECEMBER EMPLOYEE REPORT FORMAT
The upload parser has been updated for the newly supplied file
R_1796874536069(2).xls (FILE DISPOSAL TIME TAKEN REPORT - DESIGNATION WISE).
It reads the report period from column 2 and employee data from columns 1-13:
S.No, Designation, Employee Name, Section, Opening Inbox+Created,
Opening Parked, Files Created, Files Received, Files UnParked,
Disposed A, Disposed B, Disposed Total C, Average Response Time.
This version is verified against the latest uploaded workbook containing 74 employee rows.

IMPORTANT: GitHub Pages is static hosting. Uploading through this page updates only
that browser session. It does not securely save the workbook for all viewers. Shared,
permanent updates and secure Admin Login require a server-side backend.
