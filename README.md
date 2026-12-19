# MAJU Student Management Portal (simple version)

## How to run
1. Install Node.js (LTS) from nodejs.org
2. Open this folder in VS Code and open a terminal
3. Run:  npm install
4. Run:  npm start
5. Open: http://localhost:3000

Stop with Ctrl + C. After changing a .js file, stop and start again.

Teacher login: teacher@maju.edu.pk / teacher123 (demo password)

## Files
- pages/             HTML pages (what you see)
- public/style.css   colours and layout
- server.js          starts the server
- student-routes.js  register, login, student pages
- teacher-routes.js  teacher pages, edit, delete, export
- excel.js           reads and writes data/students.xlsx
- helpers.js         small shared functions

## How a click works
Browser sends a form -> a route in a .js file runs -> it reads or writes Excel
-> it fills the blanks {{like_this}} in an HTML page -> the browser shows it.

## Team reading order
1. pages/login.html
2. server.js
3. student-routes.js
4. teacher-routes.js
5. excel.js and helpers.js

Close students.xlsx in Excel while using the portal.
Do not share it: it contains password hashes. Use the Export button instead.
