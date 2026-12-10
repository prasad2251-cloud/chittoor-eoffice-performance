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
