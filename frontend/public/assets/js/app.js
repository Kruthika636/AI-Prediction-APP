const BASE_URL = "http://127.0.0.1:5000";
let currentDeletePatients = [];

console.log('app.js loaded, BASE_URL=', BASE_URL);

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

    if (!isValidEmail(patient.email)) {
        alert("Please enter a valid email address.");
        return;
    }

    console.log('Submitting patient', patient);
    fetch(`${BASE_URL}/add`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(patient)
    })
    .then(async response => {
        const text = await response.text();
        let data;
        try { data = JSON.parse(text); } catch (e) { data = text; }
        if (!response.ok) {
            console.error('Server error', response.status, data);
            alert('Server error: ' + response.status + ' - ' + JSON.stringify(data));
            return;
        }
        alert("Patient Saved Successfully");
        console.log('Add response:', data);
        const remarksEl = document.getElementById("remarks");
        if (remarksEl) {
            if (data && data.prediction) {
                remarksEl.value = data.prediction;
            } else if (data && data.remarks) {
                remarksEl.value = data.remarks;
            }
        }
    })
    .catch(error => {
        console.error('Fetch failed', error);
        alert("Unable to save patient: " + (error && error.message ? error.message : error));
    });
}

function updatePredictionField() {
    const glucose = parseFloat(document.getElementById("glucose").value);
    const hb = parseFloat(document.getElementById("hb").value);
    const cholesterol = parseFloat(document.getElementById("cholesterol").value);
    const remarksEl = document.getElementById("remarks");

    console.log('updatePredictionField called', { glucose, hb, cholesterol });

    if (!remarksEl) return;
    if (isNaN(glucose) || isNaN(hb) || isNaN(cholesterol)) {
        remarksEl.value = "";
        return;
    }

    console.log('fetching prediction from', `${BASE_URL}/predict`);

    fetch(`${BASE_URL}/predict`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ glucose, hb, cholesterol })
    })
    .then(async response => {
        console.log('predict response status', response.status);
        const text = await response.text();
        let data;
        try { data = JSON.parse(text); } catch (e) { data = text; }
        console.log('predict response raw', text, 'parsed', data);
        if (!response.ok) {
            throw data;
        }
        return data;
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
                <td>${patient.prediction || patient.remarks || ""}</td>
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
function deletePatientById(id) {
    if (!id) {
        alert("Provide a valid patient ID or serial number.");
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to delete this patient?"
    );
    if (!confirmDelete) return;

    fetch(`${BASE_URL}/delete/${id}`, {
        method: "DELETE"
    })
    .then(async response => {
        const data = await response.json();
        if (!response.ok) {
            throw data;
        }
        alert(data.message || "Patient Deleted Successfully");
        document.getElementById("deleteId").value = "";
        loadDeletePatients();
    })
    .catch(error => {
        console.error(error);
        alert("Delete Failed: " + (error.message || JSON.stringify(error)));
    });
}

function deletePatient() {
    const rawValue = document.getElementById("deleteId").value.trim();
    if (!rawValue) {
        alert("Enter Patient ID or serial number.");
        return;
    }

    if (/^\d+$/.test(rawValue)) {
        const serial = parseInt(rawValue, 10);
        if (!currentDeletePatients.length || serial < 1 || serial > currentDeletePatients.length) {
            alert("Invalid serial number. Please use a number from the list below.");
            return;
        }
        deletePatientById(currentDeletePatients[serial - 1]._id);
        return;
    }

    deletePatientById(rawValue);
}

function loadDeletePatients() {
    const listContainer = document.getElementById("deletePatientList");
    if (!listContainer) return;

    fetch(`${BASE_URL}/read`)
    .then(response => response.json())
    .then(data => {
        currentDeletePatients = Array.isArray(data) ? data : [];
        if (!currentDeletePatients.length) {
            listContainer.innerHTML = `
                <tr>
                    <td colspan="8" class="text-muted">No patients found.</td>
                </tr>`;
            return;
        }

        const rows = currentDeletePatients.map((patient, index) => {
            const patientName = patient.name || "Unnamed";
            const patientEmail = patient.email || "";
            const patientGlucose = patient.glucose || "";
            const patientHb = patient.haemoglobin || patient.hb || "";
            const patientCholesterol = patient.cholesterol || "";
            return `
            <tr>
                <td>${index + 1}</td>
                <td>${patientName}</td>
                <td>${patientEmail}</td>
                <td>${patientGlucose}</td>
                <td>${patientHb}</td>
                <td>${patientCholesterol}</td>
                <td>${patient._id || ""}</td>
                <td><button class="danger button-sm" onclick="deletePatientById('${patient._id}')">Delete</button></td>
            </tr>`;
        }).join("");

        listContainer.innerHTML = rows;
    })
    .catch(error => {
        console.error(error);
        listContainer.innerHTML = `
            <tr>
                <td colspan="8" class="text-muted">Failed to load patients.</td>
            </tr>`;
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

    if (window.location.pathname.includes("delete.html")) {
        loadDeletePatients();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage);
} else {
    initializePage();
}
