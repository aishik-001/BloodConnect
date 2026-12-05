
import { db } from "./firebase-config.js";

import {
    collection,
    getDocs,
    addDoc,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// HTML elements
const grid = document.getElementById("donorGrid");
const count = document.getElementById("resultCount");
const empty = document.getElementById("emptyState");

const bloodFilter = document.getElementById("bloodFilter");
const locationFilter = document.getElementById("locationFilter");
const searchBtn = document.getElementById("searchBtn");

const donorForm = document.getElementById("donorForm");
const formMessage = document.getElementById("formMessage");

let allDonors = [];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getInitials(name) {
    return name.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();
}

// Display donors
function displayDonors(donors) {
    if (!donors || donors.length === 0) {
        grid.innerHTML = "";
        count.textContent = "0 donors found";
        empty.hidden = false;
        return;
    }

    empty.hidden = true;

    grid.innerHTML = donors.map(donor => `
        <article class="donor-card">
            <div class="donor-head">
                <div class="donor-avatar">
                    ${escapeHTML(getInitials(donor.name || ""))}
                </div>
                <span class="blood-pill">
                    ${escapeHTML(donor.bloodGroup)}
                </span>
            </div>

            <h3>${escapeHTML(donor.name)}</h3>

            <p class="place">${escapeHTML(donor.location)}</p>

            <div class="donor-meta">
                <span>● Listed donor</span>
                <span>BloodConnect</span>
            </div>
        </article>
    `).join("");

    count.textContent =
        `${donors.length} donor${donors.length === 1 ? "" : "s"} found`;
}

// Load approved donors from Firestore
async function loadDonors() {
    try {
        grid.innerHTML = "<p>Loading donors...</p>";

        const donorsQuery = query(
            collection(db, "donors"),
            where("status", "==", "Approved")
        );

        const snapshot = await getDocs(donorsQuery);

        allDonors = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        searchDonors();

    } catch (error) {
        grid.innerHTML = "";
        count.textContent = "Connection failed";
        empty.hidden = false;
        empty.textContent = "Unable to load donors. Please try again.";

        console.error("Donor loading error:", error);
    }
}

// Search donors
function searchDonors() {
    const bloodGroup = bloodFilter.value;
    const location = locationFilter.value.trim().toLowerCase();

    const filteredDonors = allDonors.filter(donor => {
        const matchesBlood =
            !bloodGroup || donor.bloodGroup === bloodGroup;

        const matchesLocation =
            !location ||
            String(donor.location || "").toLowerCase().includes(location);

        return matchesBlood && matchesLocation;
    });

    displayDonors(filteredDonors);
}

searchBtn.addEventListener("click", searchDonors);
bloodFilter.addEventListener("change", searchDonors);
locationFilter.addEventListener("input", searchDonors);

// Donor registration
donorForm.addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(donorForm);

    const donorData = {
        name: String(formData.get("name") || "").trim(),
        bloodGroup: formData.get("blood"),
        location: String(formData.get("location") || "").trim(),
        status: "Pending",
        availability: "Not confirmed"
    };

    formMessage.textContent = "Registering donor...";
    formMessage.style.color = "#555";

    try {
        if (!donorData.name || !donorData.bloodGroup || !donorData.location) {
            throw new Error("Please complete all required fields.");
        }

        await addDoc(collection(db, "donors"), donorData);

        formMessage.textContent =
            "Donor registration submitted! Awaiting admin approval.";

        formMessage.style.color = "green";

        donorForm.reset();

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.style.color = "red";
        console.error("Registration error:", error);
    }
});

// Blood request form
const bloodRequestForm = document.getElementById("bloodRequestForm");
const requestMessage = document.getElementById("requestMessage");

bloodRequestForm.addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(bloodRequestForm);

    const requestData = {
        requesterName: String(formData.get("requesterName") || "").trim(),
        bloodGroup: formData.get("bloodGroup"),
        location: String(formData.get("location") || "").trim(),
        units: Number(formData.get("units")),
        message: String(formData.get("message") || "").trim(),
        status: "Pending",
        createdAt: serverTimestamp()
    };

    requestMessage.textContent = "Submitting your request...";
    requestMessage.style.color = "#555";

    try {
        if (
            !requestData.requesterName ||
            !requestData.bloodGroup ||
            !requestData.location ||
            !Number.isInteger(requestData.units) ||
            requestData.units < 1
        ) {
            throw new Error("Please enter valid request details.");
        }

        await addDoc(collection(db, "blood_requests"), requestData);

        requestMessage.textContent =
            "✓ Blood request submitted successfully!";

        requestMessage.style.color = "green";

        bloodRequestForm.reset();

    } catch (error) {
        requestMessage.textContent = error.message;
        requestMessage.style.color = "red";
        console.error("Blood request error:", error);
    }
});

// Load donors when website opens
loadDonors();
