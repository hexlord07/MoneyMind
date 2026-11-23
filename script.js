let income = 0;
let expense = 0;
let transactions = [];
let financeChart;
let editingIndex = -1;
let currentFilter = "all";

const STORAGE_KEY = "moneyMindTransactions";
const rupee = "\u20B9";

function saveTransactions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadTransactions() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        transactions = savedData ? JSON.parse(savedData) : [];
        if (!Array.isArray(transactions)) transactions = [];
    } catch (error) {
        transactions = [];
    }
}

function updateDashboard() {
    income = 0;
    expense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else if (transaction.type === "expense") {
            expense += transaction.amount;
        }
    });

    document.getElementById("income").innerText = rupee + income;
    document.getElementById("expense").innerText = rupee + expense;
    document.getElementById("balance").innerText = rupee + (income - expense);

    renderTransactions();
    updateFinanceChart();
    updateBudget();
    updateReports();
}


function filterTransactions(type) {
    currentFilter = type;
    renderTransactions();
}
function renderTransactions() {
    const list = document.getElementById("transactionList");
    list.innerHTML = "";

    transactions.forEach(function(transaction, index) {
        if (currentFilter !== "all" && transaction.type !== currentFilter) {
            return;
        }
        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const typeCell = document.createElement("td");
        typeCell.textContent =
            transaction.type === "income" ? "Income" : "Expense";
        typeCell.className =
            transaction.type === "income" ? "income-type" : "expense-type";

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category || "-";

        const amountCell = document.createElement("td");
        amountCell.textContent = rupee + transaction.amount;

        const dateCell = document.createElement("td");
        const date = transaction.date ? new Date(transaction.date) : null;
        dateCell.textContent =
            date && !isNaN(date.getTime())
                ? date.toLocaleDateString()
                : "-";

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.onclick = function() {
            editTransaction(index);
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = function() {
            deleteTransaction(index);
        };

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);
        row.appendChild(typeCell);
        row.appendChild(categoryCell);
        row.appendChild(amountCell);
        row.appendChild(dateCell);
        row.appendChild(actionsCell);

        list.appendChild(row);
    });
}

function updateFinanceChart() {
    const canvas = document.getElementById("financeChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (financeChart) {
        financeChart.destroy();
    }

    financeChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: ["Income", "Expenses"],
            datasets: [{
                label: "Amount",
                data: [income, expense],
                backgroundColor: ["#22c55e", "#fb7185"],
                borderRadius: 12,
                borderSkipped: false,
                barThickness: 100,
                maxBarThickness: 120
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: "easeOutQuart"
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: "#14532d",
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return "Amount: " + rupee +
                                Number(context.raw).toLocaleString("en-IN");
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#e5eee8"
                    },
                    ticks: {
                        callback: function(value) {
                            return rupee + Number(value).toLocaleString("en-IN");
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function addTransaction() {
    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;

    if (description === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid description and amount!");
        return;
    }

    if (category === "") {
        alert("Please select a category!");
        return;
    }

    if (editingIndex >= 0) {
        transactions[editingIndex].description = description;
        transactions[editingIndex].amount = amount;
        transactions[editingIndex].type = type;
        transactions[editingIndex].category = category;
        editingIndex = -1;
        document.querySelector(".transaction button").textContent = "Add Transaction";
    } else {
        transactions.push({
            description: description,
            amount: amount,
            type: type,
            category: category,
            date: new Date().toISOString()
        });
    }

    saveTransactions();

    document.getElementById("description").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("category").value = "";

    updateDashboard();
}

function editTransaction(index) {
    const transaction = transactions[index];

    document.getElementById("description").value = transaction.description;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("type").value = transaction.type;
    document.getElementById("category").value = transaction.category || "";

    editingIndex = index;
    document.querySelector(".transaction button").textContent = "Update Transaction";

    document.querySelector(".transaction").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteTransaction(index) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) return;

    transactions.splice(index, 1);
    editingIndex = -1;

    document.querySelector(".transaction button").textContent = "Add Transaction";
    document.getElementById("description").value = "";
    document.getElementById("amount").value = "";

    saveTransactions();
    updateDashboard();
}

function logout() {
    localStorage.removeItem("loggedInUser");
    alert("You have been logged out successfully!");
    window.location.href = "login.html";
}










// ===== MONTHLY BUDGET FUNCTIONALITY =====

const BUDGET_KEY = "moneyMindMonthlyBudget";

function saveBudget() {
    const input = document.getElementById("monthlyBudget");
    const amount = Number(input.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid monthly budget!");
        return;
    }

    localStorage.setItem(BUDGET_KEY, amount);
    updateBudget();
    alert("Monthly budget saved successfully!");
}

function updateBudget() {
    const budget = Number(localStorage.getItem(BUDGET_KEY)) || 0;

    const spent = transactions.reduce(function(total, transaction) {
        if (transaction.type === "expense") {
            return total + Number(transaction.amount || 0);
        }
        return total;
    }, 0);

    const remaining = budget - spent;
    const percentage = budget > 0
        ? Math.min((spent / budget) * 100, 100)
        : 0;

    document.getElementById("budgetTotal").textContent =
        rupee + budget;

    document.getElementById("budgetSpent").textContent =
        rupee + spent;

    document.getElementById("budgetRemaining").textContent =
        rupee + remaining;

    document.getElementById("budgetProgressBar").style.width =
        percentage + "%";

    document.getElementById("budgetMessage").textContent =
        budget === 0
            ? "Set a budget to start tracking."
            : remaining < 0
                ? "You have exceeded your monthly budget!"
                : remaining === 0
                    ? "Your budget is fully used."
                    : "You still have money left in your budget.";

    document.getElementById("monthlyBudget").value =
        budget || "";
}

// ===== END MONTHLY BUDGET =====

loadTransactions();
updateDashboard();

// ===== FINANCIAL REPORTS =====

function updateReports() {
    const totalIncome = income;
    const totalExpense = expense;
    const savings = totalIncome - totalExpense;

    const savingsRate = totalIncome > 0
        ? (savings / totalIncome) * 100
        : 0;

    document.getElementById("reportIncome").textContent = rupee + totalIncome;
    document.getElementById("reportExpense").textContent = rupee + totalExpense;
    document.getElementById("reportSavings").textContent = rupee + savings;
    document.getElementById("reportSavingsRate").textContent = savingsRate.toFixed(1) + "%";
}

// ===== END FINANCIAL REPORTS =====



