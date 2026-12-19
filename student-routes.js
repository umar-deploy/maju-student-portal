// Everything a student can do: register, log in, view own record
const express = require("express");
const bcrypt = require("bcryptjs");
const { readData, changeData } = require("./excel");
const helpers = require("./helpers");

const router = express.Router();

// Show the registration page, with an error message if there is one
function showRegister(res, message, form) {
  helpers.showPage(res, "register.html", {
    message: message,
    name: form.name || "",
    email: form.email || "",
    options: helpers.departmentOptions(form.department),
  });
}

// Show the student login page
function showLogin(res, message, email) {
  helpers.showPage(res, "login.html", { message: message, email: email });
}

router.get("/", function (req, res) {
  showLogin(res, "", "");
});

router.get("/register", function (req, res) {
  showRegister(res, "", {});
});

router.post("/register", async function (req, res) {
  const form = req.body || {};
  const name = String(form.name || "").trim();
  const email = String(form.email || "").trim().toLowerCase();
  const department = String(form.department || "");
  const password = String(form.password || "");
  const confirm = String(form.confirm || "");

  // 1. Check what the user typed
  let message = helpers.checkDetails(name, email, department);
  if (message === "" && password.length < 6) {
    message = "Password must be at least 6 characters.";
  } else if (message === "" && password !== confirm) {
    message = "Passwords do not match.";
  }
  if (message !== "") {
    return showRegister(res, message, form);
  }

  // 2. Hide the password by turning it into a hash
  const passwordHash = await bcrypt.hash(password, 10);

  // 3. Add the student to Excel
  let newId = "";
  message = await changeData(function (data) {
    for (let i = 0; i < data.students.length; i++) {
      if (data.students[i].email === email) {
        return "This email is already registered.";
      }
    }

    // ID numbers only go up, so every ID is unique
    data.lastNumber = data.lastNumber + 1;
    newId = "MAJU-" + new Date().getFullYear() + "-" + String(data.lastNumber).padStart(3, "0");
    const date = new Date().toLocaleDateString("en-CA"); // like 2026-12-08

    data.students.push({ id: newId, name, email, department, date, passwordHash });
    return "";
  });

  if (message !== "") {
    showRegister(res, message, form);
  } else {
    showLogin(res, "Registration successful. Your Student ID is " + newId + ". Please log in.", email);
  }
});

router.post("/login", async function (req, res, next) {
  const form = req.body || {};
  const email = String(form.email || "").trim().toLowerCase();
  const password = String(form.password || "");

  // 1. Find the student
  const data = await readData();
  const student = data.students.find((s) => s.email === email);

  // 2. Check the password
  if (student && (await bcrypt.compare(password, student.passwordHash))) {
    // 3. Correct: remember the student and open the dashboard
    helpers.logIn(req, res, next, { role: "student", id: student.id }, "/student");
  } else {
    // 4. Wrong: show an error
    showLogin(res, "Wrong email or password.", email);
  }
});

// Show a page containing the logged-in student's OWN record
async function showOwnRecord(req, res, pageName) {
  const data = await readData();
  // The ID comes from the session, so a student cannot ask for someone else's
  const student = data.students.find((s) => s.id === req.session.user.id);

  if (!student) {
    return res.redirect("/logout"); // the teacher deleted this record
  }

  helpers.showPage(res, pageName, {
    id: student.id,
    name: student.name,
    email: student.email,
    department: student.department,
    date: helpers.formatDate(student.date),
  });
}

router.get("/student", helpers.onlyFor("student"), async function (req, res) {
  await showOwnRecord(req, res, "student-dashboard.html");
});

router.get("/profile", helpers.onlyFor("student"), async function (req, res) {
  await showOwnRecord(req, res, "profile.html");
});

// Handles both <form method="post" action="/logout"> and res.redirect("/logout")
router.all("/logout", function (req, res) {
  req.session.destroy(function () {
    res.redirect("/");
  });
});


module.exports = router;
