
// Student records stored in an array of objects

let students = [];

// Function to calculate grade
function calculateGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 50) return "D";
    return "F";
}

// Function to add student
function addStudent() {
    let name = document.getElementById("name").value.trim();
    let roll = document.getElementById("roll").value.trim();
    let marks = Number(document.getElementById("marks").value);

    if (!name || !roll ||
        document.getElementById("marks").value === "") {
        alert("Please fill all fields");
        return;
    }

    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
        alert("Marks must be between 0 and 100");
        return;
    }

    // Check duplicate roll number
    if (students.some(s => s.roll.toLowerCase() === roll.toLowerCase())) {
        alert("Roll number already exists");
        return;
    }

    let student = {
        name: name,
        roll: roll,
        marks: marks,
        grade: calculateGrade(marks)
    };

    students.push(student);

    displayStudents();

    document.getElementById("name").value = "";
    document.getElementById("roll").value = "";
    document.getElementById("marks").value = "";
}

// Function to display student records
function displayStudents() {
    let table = document.getElementById("studentTable");
    let search = document.getElementById("search").value
        .trim().toLowerCase();

    table.innerHTML = "";

    let filtered = students.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.roll.toLowerCase().includes(search)
    );

    filtered.forEach(student => {
        let row = document.createElement("tr");

        [student.roll, student.name, student.marks, student.grade]
            .forEach(value => {
                let cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

        let actionCell = document.createElement("td");
        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.roll);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });

    calculateStatistics();
}

// Function to delete student
function deleteStudent(roll) {
    students = students.filter(student => student.roll !== roll);
    displayStudents();
}

// Function to calculate average and highest marks
function calculateStatistics() {
    let average = 0;
    let highest = 0;

    if (students.length > 0) {
        let total = students.reduce(
            (sum, student) => sum + student.marks, 0
        );

        average = total / students.length;

        highest = Math.max(
            ...students.map(student => student.marks)
        );
    }

    document.getElementById("average").textContent =
        "Average Marks: " + average.toFixed(2);

    document.getElementById("highest").textContent =
        "Highest Marks: " + highest;

    document.getElementById("total").textContent =
        "Total Students: " + students.length;
}

// Function to export student records as JSON
function exportJSON() {
    let jsonData = JSON.stringify(students, null, 4);

    let blob = new Blob([jsonData], {
        type: "application/json"
    });

    let url = URL.createObjectURL(blob);

    let link = document.createElement("a");
    link.href = url;
    link.download = "student_records.json";
    link.click();

    URL.revokeObjectURL(url);
}

// Function to import student records from JSON
function importJSON(event) {
    let file = event.target.files[0];

    if (!file) return;

    let reader = new FileReader();

    reader.onload = function(e) {
        try {
            let data = JSON.parse(e.target.result);

            if (!Array.isArray(data)) {
                throw new Error("JSON must contain an array");
            }

            let valid = data.every(student =>
                student &&
                typeof student.name === "string" &&
                student.name.trim() !== "" &&
                typeof student.roll === "string" &&
                student.roll.trim() !== "" &&
                Number.isFinite(student.marks) &&
                student.marks >= 0 &&
                student.marks <= 100
            );

            if (!valid) {
                throw new Error("Invalid student records");
            }

            let rolls = data.map(s => s.roll.toLowerCase());

            if (new Set(rolls).size !== rolls.length) {
                throw new Error("Duplicate roll numbers found");
            }

            students = data.map(student => ({
                name: student.name.trim(),
                roll: student.roll.trim(),
                marks: student.marks,
                grade: calculateGrade(student.marks)
            }));

            displayStudents();
            alert("Student records imported successfully!");

        } catch (error) {
            alert("Import failed: " + error.message);
        }

        event.target.value = "";
    };

    reader.readAsText(file);
}

// Initial display
displayStudents();
