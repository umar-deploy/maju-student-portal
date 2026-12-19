// All reading and writing of students.xlsx happens in this file
const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "data", "students.xlsx");

// Read the workbook and return the students as a normal array
async function readData() {
  const data = { students: [], lastNumber: 0 };

  // No file yet means no students yet
  if (!fs.existsSync(FILE)) {
    return data;
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(FILE);
  const sheet = workbook.getWorksheet("Students");

  // Row 1 has the headings, so start from row 2
  for (let i = 2; i <= sheet.rowCount; i++) {
    const row = sheet.getRow(i);
    if (row.getCell(1).text !== "") {
      data.students.push({
        id: row.getCell(1).text,
        name: row.getCell(2).text,
        email: row.getCell(3).text,
        department: row.getCell(4).text,
        date: row.getCell(5).text,
        passwordHash: row.getCell(6).text,
      });
    }
  }

  // The last ID number used is kept on a second sheet
  data.lastNumber = Number(workbook.getWorksheet("Info").getCell("B1").value);
  return data;
}

// Write all the students back into the workbook
async function saveData(data) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Students");

  sheet.columns = [
    { header: "Student ID", key: "id", width: 18 },
    { header: "Full Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 30 },
    { header: "Department", key: "department", width: 28 },
    { header: "Registration Date", key: "date", width: 20 },
    { header: "Password Hash", key: "passwordHash", width: 65 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (let i = 0; i < data.students.length; i++) {
    sheet.addRow(data.students[i]);
  }

  const info = workbook.addWorksheet("Info");
  info.getCell("A1").value = "Last ID Number";
  info.getCell("B1").value = data.lastNumber;

  await workbook.xlsx.writeFile(FILE);
}

// Changes wait in a line, so two people can never save at the same time
let line = Promise.resolve();

// Read the records, let "change" edit them, then save.
// "change" returns "" if all is well, or an error message.
function changeData(change) {
  const result = line.then(async function () {
    const data = await readData();
    const message = change(data);
    if (message === "") {
      await saveData(data);
    }
    return message;
  });
  line = result.catch(function () {}); // keep the line moving after an error
  return result;
}

module.exports = { readData, changeData };
