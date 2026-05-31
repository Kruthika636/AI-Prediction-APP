const BASE_URL = "http://127.0.0.1:5000";

/* ==================================
   ADD PATIENT
================================== */
function addPatient() {

    const patient = {
        name: document.getElementById("name").value.trim(),
        dob: document.getElementById("dob").value,
        email: document.getElementById("email").value.trim(),
        glucose: parseFloat(document.getElementById("glucose").value),
        hb: parseFloat(document.getElementById("hb").value),
        cholesterol: parseFloat(document.getElementById("cholesterol").value)
    };

    if (
        !patient.name ||
        !patient.dob ||
        !patient.email ||
        isNaN(patient.glucose) ||
        isNaN(patient.hb) ||
        isNaN(patient.cholesterol)
    ) {
        alert("Please fill all fields.");
        return;
    }

    fetch(`${BASE_URL}/add`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(patient)
    })
    .then(response => response.json())
    .then(data => {

        alert("Patient Saved Successfully");

        if (data.remarks) {
            document.getElementById("remarks").value = data.remarks;
        }

        console.log(data);

    })
    .catch(error => {
        console.error(error);
        alert("Unable to save patient.");
    });
}

function updatePredictionField() {
    const glucose = parseFloat(document.getElementById("glucose").value);
    const hb = parseFloat(document.getElementById("hb").value);
    const cholesterol = parseFloat(document.getElementById("cholesterol").value);
    const remarksEl = document.getElementById("remarks");

    if (!remarksEl) return;
    if (isNaN(glucose) || isNaN(hb) || isNaN(cholesterol)) {
        remarksEl.value = "";
        return;
    }

    fetch(`${BASE_URL}/predict`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ glucose, hb, cholesterol })
    })
    .then(async response => {
        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Predict request failed: ${response.status} ${text}`);
        }
        return response.json();
    })
    .then(data => {
        if (data.verdict) {
            remarksEl.value = data.verdict;
        } else if (data.prediction) {
            // fallback to detailed prediction
            remarksEl.value = data.prediction;
        }
    })
    .catch(error => {
        console.error('Prediction fetch failed', error);
        remarksEl.value = "";
    });
}

function attachPredictionListeners() {
    const glucoseEl = document.getElementById("glucose");
    const hbEl = document.getElementById("hb");
    const cholesterolEl = document.getElementById("cholesterol");

    if (glucoseEl && hbEl && cholesterolEl) {
        [glucoseEl, hbEl, cholesterolEl].forEach(el => {
            el.addEventListener("input", updatePredictionField);
            el.addEventListener("change", updatePredictionField);
        });

        updatePredictionField();
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/* ==================================
   LOAD PATIENTS
================================== */
function loadPatients() {

    const tableBody = document.getElementById("patientTable");

    if (!tableBody) return;

    fetch(`${BASE_URL}/read`)
    .then(response => response.json())
    .then(data => {

        tableBody.innerHTML = "";

        data.forEach((patient, index) => {

            const row = `
            <tr>
                <td>${index + 1}</td>
                <td>${patient.name || ""}</td>
                <td>${patient.email || ""}</td>
                <td>${patient.glucose || ""}</td>
                <td>${patient.haemoglobin || patient.hb || ""}</td>
                <td>${patient.cholesterol || ""}</td>
                <td>${patient.remarks || ""}</td>
            </tr>
            `;

            tableBody.innerHTML += row;
        });

    })
    .catch(error => {
        console.error(error);
    });
}

/* ==================================
   UPDATE PATIENT
================================== */
function updatePatient() {

    const id = document.getElementById("id").value.trim();

    if (!id) {
        alert("Enter Patient ID");
        return;
    }

    const patient = {

        name: document.getElementById("name").value.trim(),
        dob: document.getElementById("dob").value,
        email: document.getElementById("email").value.trim(),
        glucose: parseFloat(document.getElementById("glucose").value),
        hb: parseFloat(document.getElementById("hb").value),
        cholesterol: parseFloat(document.getElementById("cholesterol").value)

    };

    if (
        !patient.name ||
        !patient.dob ||
        !patient.email ||
        isNaN(patient.glucose) ||
        isNaN(patient.hb) ||
        isNaN(patient.cholesterol)
    ) {
        alert("Please fill all fields.");
        return;
    }

    if (!isValidEmail(patient.email)) {
        alert("Please enter a valid email address.");
        return;
    }

    fetch(`${BASE_URL}/update/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(patient)

    })
    .then(response => response.json())
    .then(data => {

        alert("Patient Updated Successfully");

    })
    .catch(error => {

        console.error(error);
        alert("Update Failed");

    });
}

/* ==================================
   DELETE PATIENT
================================== */
function deletePatient() {

    const id = document.getElementById("deleteId").value.trim();

    if (!id) {
        alert("Enter Patient ID");
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) return;

    fetch(`${BASE_URL}/delete/${id}`, {
        method: "DELETE"
    })
    .then(response => response.json())
    .then(data => {

        alert("Patient Deleted Successfully");

        document.getElementById("deleteId").value = "";

    })
    .catch(error => {

        console.error(error);
        alert("Delete Failed");

    });
}

/* ==================================
   AUTO LOAD RECORDS
================================== */
function initializePage() {
    attachPredictionListeners();

    if (window.location.pathname.includes("read.html")) {
        loadPatients();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage);
} else {
    initializePage();
}