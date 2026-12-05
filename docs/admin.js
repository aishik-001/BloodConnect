
import { db, auth } from "./firebase-config.js";
import { adminLogout } from "./firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const donorTable = document.getElementById("donorTable");
const totalDonors = document.getElementById("totalDonors");
const totalGroups = document.getElementById("totalGroups");
const totalLocations = document.getElementById("totalLocations");

const searchInput = document.getElementById("searchInput");
const bloodFilter = document.getElementById("bloodFilter");

const statusMessage = document.getElementById("statusMessage");
const emptyMessage = document.getElementById("emptyMessage");
const refreshBtn = document.getElementById("refreshBtn");

const requestTable = document.getElementById("requestTable");
const requestStatus = document.getElementById("requestStatus");
const requestEmptyMessage = document.getElementById("requestEmptyMessage");

let allDonors = [];
let allRequests = [];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function loadDashboard() {
    statusMessage.textContent = "Loading donor records...";
    requestStatus.textContent = "Loading blood requests...";

    try {
        const donorSnapshot = await getDocs(collection(db, "donors"));

        allDonors = donorSnapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        updateStatistics();
        renderDonors();

        statusMessage.textContent = "Donor records loaded from Firebase.";

    } catch (error) {
        statusMessage.textContent = "Could not load donors: " + error.message;
        console.error(error);
    }

    try {
        const requestSnapshot = await getDocs(
            collection(db, "blood_requests")
        );

        allRequests = requestSnapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        renderRequests();
        requestStatus.textContent = "Blood requests loaded from Firebase.";

    } catch (error) {
        requestStatus.textContent =
            "Could not load requests: " + error.message;
        console.error(error);
    }
}

function updateStatistics() {
    totalDonors.textContent = allDonors.length;

    totalGroups.textContent = new Set(
        allDonors.map(donor => donor.bloodGroup)
    ).size;

    totalLocations.textContent = new Set(
        allDonors.map(donor =>
            String(donor.location || "").toLowerCase()
        )
    ).size;
}

function renderDonors() {
    const search = searchInput.value.trim().toLowerCase();
    const blood = bloodFilter.value;

    const filteredDonors = allDonors.filter(donor => {
        const matchesSearch =
            String(donor.name || "").toLowerCase().includes(search) ||
            String(donor.location || "").toLowerCase().includes(search);

        const matchesBlood =
            !blood || donor.bloodGroup === blood;

        return matchesSearch && matchesBlood;
    });

    if (filteredDonors.length === 0) {
        donorTable.innerHTML = "";
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    donorTable.innerHTML = filteredDonors.map(donor => {
        const status = donor.status || "Pending";

        let actionButtons = "";

        if (status === "Pending") {
            actionButtons = `
                <button class="approve-btn"
                    data-id="${escapeHTML(donor.id)}"
                    data-status="Approved">Approve</button>

                <button class="reject-btn"
                    data-id="${escapeHTML(donor.id)}"
                    data-status="Deactivated">Reject</button>
            `;
        } else if (status === "Approved") {
            actionButtons = `
                <button class="reject-btn"
                    data-id="${escapeHTML(donor.id)}"
                    data-status="Deactivated">Deactivate</button>
            `;
        } else if (status === "Deactivated") {
            actionButtons = `
                <button class="approve-btn"
                    data-id="${escapeHTML(donor.id)}"
                    data-status="Approved">Reactivate</button>
            `;
        }

        return `
            <tr>
                <td><span class="donor-name">${escapeHTML(donor.name)}</span></td>
                <td><span class="blood-badge">${escapeHTML(donor.bloodGroup)}</span></td>
                <td>${escapeHTML(donor.location)}</td>
                <td>${escapeHTML(donor.phone || "Not provided")}</td>
                <td>
                    <span class="status-badge ${escapeHTML(status.toLowerCase())}">
                        ${escapeHTML(status)}
                    </span>
                </td>
                <td><div class="action-buttons">${actionButtons}</div></td>
            </tr>
        `;
    }).join("");
}

function renderRequests() {
    if (allRequests.length === 0) {
        requestTable.innerHTML = "";
        requestEmptyMessage.hidden = false;
        return;
    }

    requestEmptyMessage.hidden = true;

    requestTable.innerHTML = allRequests.map(request => {
        const status = request.status || "Pending";

        const date = request.createdAt?.toDate
            ? request.createdAt.toDate().toLocaleString()
            : "Not available";

        return `
            <tr>
                <td>${escapeHTML(request.requesterName)}</td>
                <td><span class="blood-badge">${escapeHTML(request.bloodGroup)}</span></td>
                <td>${escapeHTML(request.location)}</td>
                <td>${escapeHTML(request.units)}</td>
                <td>${escapeHTML(request.message || "No message")}</td>
                <td>
                    <span class="status-badge ${escapeHTML(status.toLowerCase())}">
                        ${escapeHTML(status)}
                    </span>
                </td>
                <td>${escapeHTML(date)}</td>
            </tr>
        `;
    }).join("");
}

donorTable.addEventListener("click", async event => {
    const button = event.target.closest("button[data-status]");
    if (!button) return;

    const donorId = button.dataset.id;
    const newStatus = button.dataset.status;

    if (!confirm(`Are you sure you want to change this donor's status to ${newStatus}?`)) {
        return;
    }

    button.disabled = true;
    statusMessage.textContent = "Updating donor status...";

    try {
        await updateDoc(doc(db, "donors", donorId), {
            status: newStatus
        });

        await loadDashboard();
        statusMessage.textContent = "Donor status updated successfully.";

    } catch (error) {
        statusMessage.textContent = error.message;
        console.error(error);
        button.disabled = false;
    }
});

searchInput.addEventListener("input", renderDonors);
bloodFilter.addEventListener("change", renderDonors);
refreshBtn.addEventListener("click", loadDashboard);

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {
    try {
        await adminLogout();
        window.location.replace("admin-login.html");
    } catch (error) {
        alert("Logout failed: " + error.message);
    }
});

const ADMIN_UID = "O8jZDBXlogNson8JxNRMR1siZJr2";

onAuthStateChanged(auth, user => {
    if (!user || user.uid !== ADMIN_UID) {
        window.location.replace("admin-login.html");
        return;
    }

    loadDashboard();
});
