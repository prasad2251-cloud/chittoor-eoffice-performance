CHITTOOR POLICE E-OFFICE DASHBOARD - EXCEL UPLOAD ONLY
Version: Excel-only package (based on V6 employee-name and December parser fix)

NO GOOGLE APPS SCRIPT IS REQUIRED.
NO ADMIN LOGIN IS INCLUDED.
The dashboard provides a direct Choose Excel File option.

FILES
- index.html
- style.css
- script.js
- layout-fix.js
- upload.js

GITHUB UPDATE
1. Extract this ZIP.
2. In the ROOT folder of your GitHub Pages repository, replace the five matching files with these files.
3. Do not delete existing images, data.json, or other HTML pages.
4. If the repository has central.js/config.js from the abandoned central-backend attempt, these are not used by this Excel-only index.html. You may leave them in the repository; do not link central.js from index.html.
5. Commit the changes.
6. Open the dashboard and press Ctrl+F5.
7. Click Choose Excel File and select the latest E-Office Excel workbook.

SUPPORTED LATEST REPORT
The parser supports the supplied December 2026 FILE DISPOSAL TIME TAKEN REPORT (DESIGNATION WISE) SpreadsheetML .xls format, including employee names, designations and sections. The latest supplied workbook contained 74 employee rows.

IMPORTANT LIMITATION
The Excel file is read and processed inside the visitor's browser only. The upload is not saved to GitHub or a central database. After refreshing/reopening the page, the dashboard loads data.json again, so select the Excel file again. Other users will not automatically see the file you uploaded. Permanent shared updates and secure admin-only uploads require a backend/server; this package intentionally does not use Google Apps Script.


V9 PERSISTENCE FIX
------------------
The latest Excel upload is now saved in browser local storage and restored before data.json is loaded. This prevents the old published data.json report from replacing the upload after refresh on the same browser/device.

IMPORTANT LIMITATION
--------------------
GitHub Pages is static hosting. A browser upload cannot delete or overwrite the repository's data.json file and cannot distribute the uploaded report to other users. The saved report is available only in the same browser profile/device. Other users and other devices will continue to see the published data.json until the repository data.json is manually replaced or a shared backend is used. Clearing browser site data may also remove the locally saved upload.
