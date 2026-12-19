// Start here. This file sets up the server.
const express = require("express");
const session = require("express-session");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = 3000;

// Let the server read what the user typed into HTML forms
app.use(express.urlencoded({ extended: false }));

// Files in "public" (the CSS) can be opened by anyone
app.use(express.static(path.join(__dirname, "public")));

// A session remembers who is logged in
app.use(
  session({
    secret: crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 1000 }, // 1 hour
  })
);

// The pages are split into two files
app.use(require("./student-routes"));
app.use(require("./teacher-routes"));

// Runs if something unexpected goes wrong
app.use(function (error, req, res, next) {
  console.log(error);
  res.status(500).send("Something went wrong. If students.xlsx is open in Excel, close it and try again.");
});

app.listen(PORT, function () {
  console.log("Open http://localhost:" + PORT + " in your browser");
});
