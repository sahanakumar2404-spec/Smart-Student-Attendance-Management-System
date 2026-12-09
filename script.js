// STORAGE

let students = JSON.parse(
    localStorage.getItem("students")
) || [];

let attendance = JSON.parse(
    localStorage.getItem("attendance")
) || {};


// SAVE DATA

function saveData() {

    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

    localStorage.setItem(
        "attendance",
        JSON.stringify(attendance)
    );

}


// PAGE NAVIGATION

function showPage(page) {

    document.querySelectorAll(".page").forEach(p => {
        p.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    document.getElementById("pageTitle").innerText =
        page.charAt(0).toUpperCase() + page.slice(1);

    if (page === "dashboard") {
        updateDashboard();
    }

    if (page === "students") {
        displayStudents();
    }

    if (page === "attendance") {
        displayAttendance();
    }

    if (page === "reports") {
        generateReport();
    }

}


// DATE

function getToday() {

    const d = new Date();

    const year = d.getFullYear();

    const month = String(d.getMonth() + 1).padStart(2, "0");

    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

document.getElementById("attendanceDate").value = getToday();


// ADD STUDENT

function addStudent() {

    const name = document.getElementById("studentName").value.trim();

    const roll = document.getElementById("rollNumber").value.trim();

    const department = document.getElementById("department").value.trim();

    const year = document.getElementById("year").value;

    const email = document.getElementById("email").value.trim();

    const editId = document.getElementById("editId").value;

    if (!name || !roll || !department || !year) {

        alert("Please fill all required fields!");

        return;

    }

    if (!/^[A-Za-z ]+$/.test(name)) {

        alert("Enter a valid student name.");

        return;

    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        alert("Enter a valid email address.");

        return;

    }

    const duplicate = students.some(s =>
        s.roll.toLowerCase() === roll.toLowerCase() &&
        String(s.id) !== editId
    );

    if (duplicate) {

        alert("Roll Number already exists!");

        return;

    }

    if (editId) {

        const student = students.find(s => String(s.id) === editId);

        if (!student) return;

        student.name = name;
        student.roll = roll;
        student.department = department;
        student.year = year;
        student.email = email;

        alert("Student updated successfully!");

    } else {

        const student = {

            id: Date.now(),

            name: name,

            roll: roll,

            department: department,

            year: year,

            email: email

        };

        students.push(student);

        alert("Student added successfully!");

    }

    saveData();

    clearForm();

    displayStudents();

    updateDashboard();

}


// CLEAR FORM

function clearForm() {

    document.getElementById("studentName").value = "";

    document.getElementById("rollNumber").value = "";

    document.getElementById("department").value = "";

    document.getElementById("year").value = "";

    document.getElementById("email").value = "";

    document.getElementById("editId").value = "";

    document.getElementById("saveButton").innerText = "Add Student";

}


// DISPLAY STUDENTS

function displayStudents() {

    const table = document.getElementById("studentTable");

    const search = document.getElementById("searchStudent")
        .value.toLowerCase();

    table.innerHTML = "";

    const filtered = students.filter(s =>

        [s.name, s.roll, s.department, s.email]
            .join(" ")
            .toLowerCase()
            .includes(search)

    );

    filtered.forEach(s => {

        table.innerHTML += `

            <tr>

                <td>${escapeHTML(s.name)}</td>

                <td>${escapeHTML(s.roll)}</td>

                <td>${escapeHTML(s.department)}</td>

                <td>${escapeHTML(s.year)}</td>

                <td>${escapeHTML(s.email)}</td>

                <td>

                    <button onclick="editStudent(${s.id})">
                        Edit
                    </button>

                    <button onclick="deleteStudent(${s.id})">
                        Delete
                    </button>

                </td>

            </tr>

        `;

    });

    if (filtered.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">No students found.</td>
            </tr>
        `;

    }

}


// SAFE HTML

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, c => ({

        "&": "&amp;",

        "<": "&lt;",

        ">": "&gt;",

        '"': "&quot;",

        "'": "&#39;"

    })[c]);

}


// EDIT STUDENT

function editStudent(id) {

    const s = students.find(s => s.id === id);

    if (!s) return;

    document.getElementById("studentName").value = s.name;

    document.getElementById("rollNumber").value = s.roll;

    document.getElementById("department").value = s.department;

    document.getElementById("year").value = s.year;

    document.getElementById("email").value = s.email;

    document.getElementById("editId").value = s.id;

    document.getElementById("saveButton").innerText = "Update Student";

    window.scrollTo(0, 0);

}


// DELETE STUDENT

function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {

        return;

    }

    students = students.filter(s => s.id !== id);

    Object.keys(attendance).forEach(date => {

        delete attendance[date][id];

    });

    saveData();

    displayStudents();

    updateDashboard();

    displayAttendance();

}


// ATTENDANCE

function displayAttendance() {

    const date = document.getElementById("attendanceDate").value;

    const table = document.getElementById("attendanceTable");

    table.innerHTML = "";

    students.forEach(s => {

        const status = attendance[date]?.[s.id] || "Not Marked";

        let statusClass = "";

        if (status === "Present") statusClass = "present";

        if (status === "Absent") statusClass = "absent";

        table.innerHTML += `

            <tr>

                <td>${escapeHTML(s.name)}</td>

                <td>${escapeHTML(s.roll)}</td>

                <td>${escapeHTML(s.department)}</td>

                <td class="${statusClass}">${status}</td>

                <td>

                    <button onclick="markAttendance(${s.id}, 'Present')">
                        Present
                    </button>

                    <button onclick="markAttendance(${s.id}, 'Absent')">
                        Absent
                    </button>

                </td>

            </tr>

        `;

    });

    if (students.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5">No students available. Add students first.</td>
            </tr>
        `;

    }

}


// MARK ATTENDANCE

function markAttendance(id, status) {

    const date = document.getElementById("attendanceDate").value;

    if (!attendance[date]) {

        attendance[date] = {};

    }

    attendance[date][id] = status;

    saveData();

    displayAttendance();

    updateDashboard();

}


// MARK ALL PRESENT

function markAllPresent() {

    if (students.length === 0) {

        alert("Please add students first!");

        return;

    }

    const date = document.getElementById("attendanceDate").value;

    if (!attendance[date]) {

        attendance[date] = {};

    }

    students.forEach(s => {

        attendance[date][s.id] = "Present";

    });

    saveData();

    displayAttendance();

    updateDashboard();

}


// CLEAR ATTENDANCE

function clearAttendance() {

    const date = document.getElementById("attendanceDate").value;

    if (!confirm("Clear attendance for this date?")) return;

    delete attendance[date];

    saveData();

    displayAttendance();

    updateDashboard();

}


// DASHBOARD

function updateDashboard() {

    const today = getToday();

    let present = 0;

    let absent = 0;

    students.forEach(s => {

        const status = attendance[today]?.[s.id];

        if (status === "Present") present++;

        if (status === "Absent") absent++;

    });

    const total = students.length;

    const percentage = total > 0
        ? Math.round((present / total) * 100)
        : 0;

    document.getElementById("totalStudents").innerText = total;

    document.getElementById("presentStudents").innerText = present;

    document.getElementById("absentStudents").innerText = absent;

    document.getElementById("attendancePercentage").innerText =
        percentage + "%";

    const recent = document.getElementById("recentStudents");

    recent.innerHTML = "";

    students.slice(-5).reverse().forEach(s => {

        recent.innerHTML += `

            <tr>

                <td>${escapeHTML(s.name)}</td>

                <td>${escapeHTML(s.roll)}</td>

                <td>${escapeHTML(s.department)}</td>

            </tr>

        `;

    });

    if (students.length === 0) {

        recent.innerHTML = `
            <tr>
                <td colspan="3">No students added yet.</td>
            </tr>
        `;

    }

}


// REPORT GENERATION

function generateReport() {

    const from = document.getElementById("fromDate").value;

    const to = document.getElementById("toDate").value;

    if (from && to && from > to) {

        alert("From date cannot be after To date.");

        return;

    }

    let totalPresent = 0;

    let totalAbsent = 0;

    const table = document.getElementById("reportTable");

    table.innerHTML = "";

    students.forEach(s => {

        let present = 0;

        let absent = 0;

        Object.keys(attendance).forEach(date => {

            if ((!from || date >= from) && (!to || date <= to)) {

                const status = attendance[date][s.id];

                if (status === "Present") present++;

                if (status === "Absent") absent++;

            }

        });

        const total = present + absent;

        const percentage = total > 0
            ? Math.round((present / total) * 100)
            : 0;

        totalPresent += present;

        totalAbsent += absent;

        if (total > 0) {

            table.innerHTML += `

                <tr>

                    <td>${escapeHTML(s.name)}</td>

                    <td>${escapeHTML(s.roll)}</td>

                    <td>${present}</td>

                    <td>${absent}</td>

                    <td>${percentage}%</td>

                </tr>

            `;

        }

    });

    const total = totalPresent + totalAbsent;

    const percentage = total > 0
        ? Math.round((totalPresent / total) * 100)
        : 0;

    document.getElementById("reportPresent").innerText = totalPresent;

    document.getElementById("reportAbsent").innerText = totalAbsent;

    document.getElementById("reportPercentage").innerText =
        percentage + "%";

}


// DOWNLOAD CSV

function downloadReport() {

    const from = document.getElementById("fromDate").value;

    const to = document.getElementById("toDate").value;

    if (from && to && from > to) {

        alert("Invalid date range!");

        return;

    }

    let csv = "Name,Roll Number,Department,Present,Absent,Percentage\n";

    students.forEach(s => {

        let present = 0;

        let absent = 0;

        Object.keys(attendance).forEach(date => {

            if ((!from || date >= from) && (!to || date <= to)) {

                if (attendance[date][s.id] === "Present") present++;

                if (attendance[date][s.id] === "Absent") absent++;

            }

        });

        const total = present + absent;

        if (total === 0) return;

        const percentage = Math.round((present / total) * 100);

        const values = [
            s.name,
            s.roll,
            s.department,
            present,
            absent,
            percentage + "%"
        ];

        csv += values.map(v =>
            '"' + String(v).replace(/"/g, '""') + '"'
        ).join(",") + "\n";

    });

    const blob = new Blob(["\ufeff" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "Student_Attendance_Report.csv";

    link.click();

    URL.revokeObjectURL(link.href);

}


// INITIAL LOAD

updateDashboard();

displayStudents();

displayAttendance();