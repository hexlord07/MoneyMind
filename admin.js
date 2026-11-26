import { auth, db } from "./firebase.js";
const ADMIN_UID = "QkJXBfTpNUWYi7rxbfebTV4set32";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const totalUsers = document.getElementById("totalUsers");
const totalTransactions = document.getElementById("totalTransactions");
const totalMessages = document.getElementById("totalMessages");
const adminName = document.getElementById("adminName");
const adminEmail = document.getElementById("adminEmail");

function showMessage(tableId, message, columns) {
    const table = document.getElementById(tableId);
    table.replaceChildren();

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = columns;
    cell.textContent = message;

    row.appendChild(cell);
    table.appendChild(row);
}

function formatDate(value) {
    if (!value) return "Not available";

    const date = value.toDate
        ? value.toDate()
        : new Date(value);

    return isNaN(date.getTime())
        ? "Not available"
        : date.toLocaleDateString("en-IN");
}

function addRow(tableId, values) {
    const table = document.getElementById(tableId);
    const row = document.createElement("tr");

    values.forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = String(value ?? "Not available");
        row.appendChild(cell);
    });

    table.appendChild(row);
}

async function loadUsers() {
    const snapshot = await getDocs(collection(db, "users"));

    totalUsers.textContent = snapshot.size;
    document.getElementById("usersTable").replaceChildren();

    if (snapshot.empty) {
        showMessage("usersTable", "No registered users found.", 3);
        return;
    }

    snapshot.forEach(userDoc => {
        const user = userDoc.data();

        addRow("usersTable", [
            user.name,
            user.email,
            formatDate(user.createdAt)
        ]);
    });
}

async function loadTransactions() {
    const snapshot = await getDocs(collection(db, "transactions"));

    totalTransactions.textContent = snapshot.size;
    document.getElementById("transactionsTable").replaceChildren();

    if (snapshot.empty) {
        showMessage("transactionsTable", "No transactions found.", 4);
        return;
    }

    snapshot.forEach(transactionDoc => {
        const transaction = transactionDoc.data();

        addRow("transactionsTable", [
            transaction.description,
            transaction.amount,
            transaction.type,
            transaction.userId
        ]);
    });
}

async function loadMessages() {
    const snapshot = await getDocs(collection(db, "complaints"));

    totalMessages.textContent = snapshot.size;

    const table = document.getElementById("messagesTable");
    table.replaceChildren();

    if (snapshot.empty) {
        showMessage("messagesTable", "No messages found.", 7);
        return;
    }

    snapshot.forEach(messageDoc => {
        const message = messageDoc.data();
        const row = document.createElement("tr");

        const values = [
            message.messageType || message.message_type || "Complaint",
            message.userName || message.name,
            message.userEmail || message.email,
            message.subject,
            message.message,
            formatDate(message.createdAt)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = String(value ?? "Not available");
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["New", "In Progress", "Resolved"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });

        const currentStatus = message.status || "New";
        statusSelect.value = currentStatus;

        statusSelect.addEventListener("change", async () => {
            const newStatus = statusSelect.value;

            try {
                await updateDoc(
                    doc(db, "complaints", messageDoc.id),
                    { status: newStatus }
                );
            } catch (error) {
                console.error("Status update error:", error);
                alert("Status update failed. Please try again.");
                statusSelect.value = currentStatus;
            }
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);
        table.appendChild(row);
    });
}
async function loadDashboard() {
    const results = await Promise.allSettled([
        loadUsers(),
        loadTransactions(),

        loadMessages()
    ]);

    const messages = [
        ["usersTable", totalUsers, 3, "users"],
        ["transactionsTable", totalTransactions, 4, "transactions"],

        ["messagesTable", totalMessages, 7, "messages"]
    ];

    results.forEach((result, index) => {
        if (result.status === "rejected") {
            console.error("Dashboard loading error:", result.reason);

            const [tableId, counter, columns, section] = messages[index];

            counter.textContent = "Unavailable";

            showMessage(
                tableId,
                "Unable to load " + section + ". Check Firestore permissions.",
                columns
            );
        }
    });
}

onAuthStateChanged(auth, async user => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    if (user.uid !== ADMIN_UID) {
        alert("Access denied. Admin only.");
        window.location.href = "index.html";
        return;
    }
    adminName.textContent =
        user.displayName ||
        (user.email ? user.email.split("@")[0] : "Admin");

    adminEmail.textContent = user.email || "";

    await loadDashboard();
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
        await signOut(auth);
        window.location.href = "login.html";
    } catch (error) {
        console.error("Logout error:", error);
        alert("Logout failed. Please try again.");
    }
});








