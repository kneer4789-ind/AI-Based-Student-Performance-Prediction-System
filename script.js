// AI-Based Student Performance Prediction System
// PBL Phase 3
// Machine Learning Algorithm: KNN

const $ = id => document.getElementById(id);

// Demonstration dataset (synthetic academic records)
// Attendance, Marks, Assignment, Quiz, Study Hours, Class

const rawDataset = [
    [95, 92, 90, 94, 7, "Good"],
    [90, 85, 88, 86, 6, "Good"],
    [88, 82, 85, 80, 5, "Good"],
    [96, 95, 92, 90, 8, "Good"],
    [85, 80, 82, 84, 5, "Good"],
    [92, 88, 90, 85, 6, "Good"],
    [82, 78, 80, 79, 4, "Good"],
    [89, 91, 87, 90, 7, "Good"],

    [70, 65, 68, 60, 3, "Average"],
    [75, 60, 65, 62, 4, "Average"],
    [65, 58, 60, 55, 3, "Average"],
    [78, 72, 70, 68, 4, "Average"],
    [68, 62, 64, 59, 2, "Average"],
    [72, 67, 69, 65, 3, "Average"],
    [80, 70, 72, 70, 4, "Average"],
    [60, 55, 58, 60, 3, "Average"],

    [40, 35, 30, 32, 1, "Poor"],
    [35, 28, 32, 25, 1, "Poor"],
    [50, 42, 40, 38, 2, "Poor"],
    [25, 20, 22, 18, 0.5, "Poor"],
    [45, 38, 35, 40, 1, "Poor"],
    [30, 25, 28, 24, 1, "Poor"],
    [55, 45, 42, 40, 2, "Poor"],
    [48, 40, 38, 35, 1.5, "Poor"]
];

const classes = ["Good", "Average", "Poor"];

// Data preprocessing: validation and duplicate removal

const dataset = rawDataset.filter((row, index, all) =>
    row.length === 6 &&
    row.slice(0, 4).every(v =>
        Number.isFinite(v) && v >= 0 && v <= 100
    ) &&
    Number.isFinite(row[4]) &&
    row[4] >= 0 && row[4] <= 24 &&
    classes.includes(row[5]) &&
    all.findIndex(r =>
        JSON.stringify(r) === JSON.stringify(row)
    ) === index
);

// Feature selection and normalization

function normalize(data) {
    return [
        data[0] / 100,
        data[1] / 100,
        data[2] / 100,
        data[3] / 100,
        data[4] / 24
    ];
}

// Euclidean Distance

function distance(a, b) {
    return Math.sqrt(
        a.reduce((sum, value, index) =>
            sum + Math.pow(value - b[index], 2), 0)
    );
}

// K-Nearest Neighbors Machine Learning

function predictKNN(input, trainingData = dataset, k = 3) {

    const normalizedInput = normalize(input);

    const neighbors = trainingData.map(row => ({
        category: row[5],
        distance: distance(
            normalizedInput,
            normalize(row)
        )
    }));

    neighbors.sort((a, b) =>
        a.distance - b.distance
    );

    const nearest = neighbors.slice(0, k);

    const votes = {
        Good: 0,
        Average: 0,
        Poor: 0
    };

    nearest.forEach(item => {
        votes[item.category]++;
    });

    return nearest.reduce((best, item) =>
        votes[item.category] > votes[best]
            ? item.category : best,
        nearest[0].category
    );
}

// Local student record storage

let records = [];

try {
    records = JSON.parse(
        localStorage.getItem("pbl3Records") || "[]"
    );
    if (!Array.isArray(records)) records = [];
} catch {
    records = [];
}

function saveRecords() {
    try {
        localStorage.setItem(
            "pbl3Records",
            JSON.stringify(records)
        );
    } catch {
        // Records remain available for this session.
    }
}

// Academic recommendations

function getRecommendation(category, values) {

    const suggestions = [];

    if (category === "Good") {
        suggestions.push(
            "Maintain your academic performance."
        );
    } else if (category === "Average") {
        suggestions.push(
            "Focus on consistent academic improvement."
        );
    } else {
        suggestions.push(
            "Additional academic support is recommended."
        );
    }

    if (values[0] < 75)
        suggestions.push("Improve class attendance.");

    if (values[1] < 60)
        suggestions.push("Revise previous examination topics.");

    if (values[2] < 60)
        suggestions.push("Improve assignment quality.");

    if (values[3] < 60)
        suggestions.push("Practice internal quiz questions.");

    if (values[4] < 3)
        suggestions.push("Increase regular study time.");

    return suggestions.join(" ");
}

// Student prediction form

$("predictionForm").addEventListener(
    "submit", function(event) {

    event.preventDefault();

    const name = $("name").value.trim();

    const values = [
        Number($("attendance").value),
        Number($("marks").value),
        Number($("assignment").value),
        Number($("quiz").value),
        Number($("hours").value)
    ];

    if (!name ||
        !values.slice(0, 4).every(v =>
            Number.isFinite(v) && v >= 0 && v <= 100
        ) ||
        !Number.isFinite(values[4]) ||
        values[4] < 0 || values[4] > 24
    ) {
        alert("Please enter valid student details.");
        return;
    }

    const category = predictKNN(values);

    const risk = category === "Good"
        ? "Low"
        : category === "Average"
        ? "Medium"
        : "High";

    const recommendation =
        getRecommendation(category, values);

    $("result").textContent =
        "Prediction: " + category +
        " Performance | Risk Level: " + risk;

    $("result").style.color =
        category === "Good" ? "#16a34a" :
        category === "Average" ? "#b45309" :
        "#dc2626";

    $("recommendation").textContent =
        "Recommendation: " + recommendation;

    records.push({
        name,
        attendance: values[0],
        marks: values[1],
        assignment: values[2],
        quiz: values[3],
        hours: values[4],
        category,
        risk,
        recommendation
    });

    saveRecords();
    displayRecords();
    updateDashboard();
});

// Dashboard statistics

function updateDashboard() {

    $("total").textContent = records.length;

    $("good").textContent = records.filter(
        r => r.category === "Good"
    ).length;

    $("average").textContent = records.filter(
        r => r.category === "Average"
    ).length;

    $("poor").textContent = records.filter(
        r => r.category === "Poor"
    ).length;

    drawChart();
}

// Performance visualization

function drawChart() {

    let chart = $("performanceChart");

    if (!chart) {
        chart = document.createElement("div");
        chart.id = "performanceChart";
        chart.style.marginTop = "25px";
        $("dashboard").appendChild(chart);
    }

    chart.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Performance Distribution";
    chart.appendChild(heading);

    const colors = ["#16a34a", "#b45309", "#dc2626"];

    classes.forEach((category, index) => {

        const count = records.filter(
            r => r.category === category
        ).length;

        const percentage = records.length
            ? count / records.length * 100 : 0;

        const label = document.createElement("p");

        label.textContent = category + ": " +
            percentage.toFixed(1) + "%";

        chart.appendChild(label);

        const track = document.createElement("div");

        track.style.cssText =
            "background:#e2e8f0;height:20px;" +
            "border-radius:6px;margin:8px 0 15px;";

        const bar = document.createElement("div");

        bar.style.width = percentage + "%";
        bar.style.height = "20px";
        bar.style.background = colors[index];
        bar.style.borderRadius = "6px";

        track.appendChild(bar);
        chart.appendChild(track);
    });
}

// Student records and linear searching

function displayRecords() {

    const search = $("search").value.toLowerCase();

    const filtered = records.filter(record =>
        record.name.toLowerCase().includes(search)
    );

    const table = $("recordTable");

    table.replaceChildren();

    filtered.forEach(record => {

        const row = table.insertRow();

        [
            record.name,
            record.attendance + "%",
            record.marks + "%",
            record.category,
            record.risk
        ].forEach((value, index) => {

            const cell = row.insertCell();
            cell.textContent = value;

            if (index === 3) {
                cell.className =
                    record.category.toLowerCase();
            }
        });
    });
}

// Sorting student records

function sortRecords() {

    const rank = {
        Good: 3,
        Average: 2,
        Poor: 1
    };

    records.sort((a, b) =>
        rank[b.category] - rank[a.category] ||
        b.marks - a.marks
    );

    saveRecords();
    displayRecords();
}

// Display academic dataset

function displayDataset() {

    $("datasetInfo").textContent =
        "Total labelled records: " + dataset.length +
        " | Features: 5 | Classes: 3" +
        " | Synthetic demonstration dataset";

    let html = `
        <table>
        <thead>
        <tr>
            <th>ID</th>
            <th>Attendance</th>
            <th>Marks</th>
            <th>Assignment</th>
            <th>Quiz</th>
            <th>Study Hours</th>
            <th>Class</th>
        </tr>
        </thead>
        <tbody>
    `;

    dataset.forEach((row, index) => {

        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${row[0]}%</td>
                <td>${row[1]}%</td>
                <td>${row[2]}%</td>
                <td>${row[3]}%</td>
                <td>${row[4]}</td>
                <td>${row[5]}</td>
            </tr>
        `;
    });

    html += "</tbody></table>";

    $("datasetTable").innerHTML = html;
}

// Model evaluation using Leave-One-Out testing

function evaluateModel() {

    let correct = 0;

    const matrix = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    dataset.forEach((row, index) => {

        const trainingData = dataset.filter(
            (_, i) => i !== index
        );

        const prediction = predictKNN(
            row.slice(0, 5),
            trainingData
        );

        if (prediction === row[5]) {
            correct++;
        }

        matrix[classes.indexOf(row[5])]
              [classes.indexOf(prediction)]++;
    });

    const accuracy =
        correct / dataset.length * 100;

    $("accuracy").innerHTML = `
        Model Accuracy: ${accuracy.toFixed(2)}%
        <br>
        Correct Predictions: ${correct}/${dataset.length}
        <br>
        Algorithm: KNN (K = 3)
        <br>
        Validation: Leave-One-Out Cross Validation
        <br>
        <small>
        Results are based on synthetic demonstration
        data, not verified real-world accuracy.
        </small>

        <h3>Confusion Matrix</h3>

        <table>
        <tr>
            <th>Actual / Predicted</th>
            <th>Good</th>
            <th>Average</th>
            <th>Poor</th>
        </tr>

        ${matrix.map((row, i) => `
            <tr>
                <td>${classes[i]}</td>
                ${row.map(v => `<td>${v}</td>`).join("")}
            </tr>
        `).join("")}

        </table>
    `;
}

// CSV report download

function downloadCSV() {

    if (records.length === 0) {
        alert("No student records available.");
        return;
    }

    const escapeCSV = value => {
        let s = String(value);

        if (/^[\s]*[=+\-@]/.test(s)) {
            s = "'" + s;
        }

        return '"' + s.replace(/"/g, '""') + '"';
    };

    const rows = [
        [
            "Name", "Attendance", "Marks",
            "Assignment", "Quiz", "Study Hours",
            "Prediction", "Risk", "Recommendation"
        ],

        ...records.map(r => [
            r.name,
            r.attendance,
            r.marks,
            r.assignment,
            r.quiz,
            r.hours,
            r.category,
            r.risk,
            r.recommendation
        ])
    ];

    const csv = rows.map(row =>
        row.map(escapeCSV).join(",")
    ).join("\n");

    const blob = new Blob(
        [csv], { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Student_Performance_Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Initialize website

displayDataset();
displayRecords();
updateDashboard();
evaluateModel();
