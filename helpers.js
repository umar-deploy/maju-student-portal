// Small functions used by both route files
const fs = require("fs");
const path = require("path");

const departments = [
  "Computer Science",
  "Software Engineering",
  "Information Technology",
  "Artificial Intelligence",
  "Business Administration",
  "Accounting and Finance",
];

// Stops typed text such as <script> from running as code in a page
function safe(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Open an HTML file from "pages" and fill in its blanks:
//   {{name}}      = plain text (made safe)
//   {{{rows}}}    = HTML that our own code built
function showPage(res, fileName, values) {
  const html = fs.readFileSync(path.join(__dirname, "pages", fileName), "utf8");

  const filled = html.replace(/\{\{\{(\w+)\}\}\}|\{\{(\w+)\}\}/g, function (match, htmlName, textName) {
    if (htmlName) {
      return values[htmlName];
    }
    return safe(values[textName]);
  });

  res.set("Cache-Control", "no-store"); // do not keep private pages after logout
  res.send(filled);
}

// Build the <option> list for a department dropdown
function departmentOptions(selected) {
  let options = "";
  for (const department of departments) {
    const mark = department === selected ? "selected" : "";
    options += `<option ${mark}>${department}</option>`;
  }
  return options;
}

// Check name, email and department. Returns "" if everything is fine.
function checkDetails(name, email, department) {
  if (name === "" || email === "" || department === "") {
    return "Please fill in all fields.";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    return "Please enter a valid email address.";
  } else if (!departments.includes(department)) {
    return "Please choose a department from the list.";
  }
  return "";
}

// Turn "2026-12-08" into "08 Dec 2026"
function formatDate(text) {
  const date = new Date(text + "T00:00:00");
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// Remember the user, then open their first page
function logIn(req, res, next, user, address) {
  req.session.regenerate(function (error) {
    if (error) {
      return next(error);
    }
    req.session.user = user;
    res.redirect(address);
  });
}

// Guard a page: only the given role may open it
function onlyFor(role) {
  return function (req, res, next) {
    if (req.session.user && req.session.user.role === role) {
      next(); // allowed
    } else if (role === "teacher") {
      res.redirect("/teacher-login");
    } else {
      res.redirect("/");
    }
  };
}

module.exports = { departments, safe, showPage, departmentOptions, checkDetails, formatDate, logIn, onlyFor };
