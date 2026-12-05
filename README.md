# sales-dashboard-frontend-main
Nexora Global - Charts dashboard (amCharts 5)

HOW TO RUN
1. Unzip or clone this folder.
2. In VS Code: right click charts-test.html -> Open with Live Server
   (or run:  python3 -m http.server 8000   inside this folder, then open
   http://localhost:8000/charts-test.html).
3. Do NOT double-click the html file: open it over http, not file://.
4. Internet is needed: amCharts is loaded from a CDN, and the data comes
   from the live API.

DATA
The charts read their data from the live API with fetch().
The API base URL is in ONE place: API_BASE at the top of js/charts/charts-test.js.
To use a local backend, change it to http://localhost:3000/api

FOLDERS
  charts-test.html, charts-test.css   the page
  js/charts/                          one JavaScript file per chart
