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




// ===== MONEY MIND INVESTMENT TRACKER =====

const MM_INVESTMENT_KEY = "moneyMindInvestments";
let mmInvestments = [];

function loadInvestments() {
    try {
        const saved = localStorage.getItem(MM_INVESTMENT_KEY);
        mmInvestments = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(mmInvestments)) {
            mmInvestments = [];
        }
    } catch (error) {
        mmInvestments = [];
    }

    renderInvestments();
}

function saveInvestments() {
    localStorage.setItem(
        MM_INVESTMENT_KEY,
        JSON.stringify(mmInvestments)
    );
}

function addInvestment() {
    const name = document.getElementById("investmentName").value.trim();
    const category = document.getElementById("investmentCategory").value;
    const invested = Number(document.getElementById("investedAmount").value);
    const current = Number(document.getElementById("currentValue").value);

    if (!name || !category ||
        !Number.isFinite(invested) || invested <= 0 ||
        !Number.isFinite(current) || current < 0) {
        alert("Please enter valid investment details!");
        return;
    }

    mmInvestments.push({
        name: name,
        category: category,
        invested: invested,
        current: current,
        date: new Date().toISOString()
    });

    saveInvestments();

    document.getElementById("investmentName").value = "";
    document.getElementById("investmentCategory").value = "";
    document.getElementById("investedAmount").value = "";
    document.getElementById("currentValue").value = "";

    renderInvestments();
    alert("Investment added successfully!");
}

function renderInvestments() {
    const list = document.getElementById("investmentList");

    if (!list) return;

    list.innerHTML = "";

    let totalInvested = 0;
    let totalCurrent = 0;

    mmInvestments.forEach(function(item, index) {
        const profitLoss = item.current - item.invested;

        totalInvested += item.invested;
        totalCurrent += item.current;

        const row = document.createElement("tr");

        const values = [
            item.name,
            item.category,
            rupee + item.invested.toLocaleString("en-IN"),
            rupee + item.current.toLocaleString("en-IN"),
            (profitLoss >= 0 ? "+" : "") +
                rupee + profitLoss.toLocaleString("en-IN")
        ];

        values.forEach(function(value, cellIndex) {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (cellIndex === 4) {
                cell.style.color = profitLoss >= 0 ? "green" : "red";
            }

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.onclick = function() {
            if (confirm("Delete this investment?")) {
                mmInvestments.splice(index, 1);
                saveInvestments();
                renderInvestments();
            }
        };

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        list.appendChild(row);
    });

    const totalProfitLoss = totalCurrent - totalInvested;

    document.getElementById("totalInvested").textContent =
        rupee + totalInvested.toLocaleString("en-IN");

    document.getElementById("totalCurrentValue").textContent =
        rupee + totalCurrent.toLocaleString("en-IN");

    const profitElement = document.getElementById("totalProfitLoss");

    profitElement.textContent =
        (totalProfitLoss >= 0 ? "+" : "") +
        rupee + totalProfitLoss.toLocaleString("en-IN");

    profitElement.style.color =
        totalProfitLoss >= 0 ? "green" : "red";
}

// Load saved investment records
loadInvestments();

// ===== END INVESTMENT TRACKER =====


// ===== MONEY MIND SAVING CHALLENGE =====

const MM_SAVING_CHALLENGE_KEY = "moneyMindSavingChallenge";

function updateSavingChallenge() {
    const goal = Number(document.getElementById("savingGoal").value);
    const saved = Number(document.getElementById("savedAmount").value);

    if (!Number.isFinite(goal) || goal <= 0 ||
        !Number.isFinite(saved) || saved < 0) {
        alert("Please enter a valid saving goal and saved amount.");
        return;
    }

    const challenge = {
        goal: goal,
        saved: saved
    };

    localStorage.setItem(
        MM_SAVING_CHALLENGE_KEY,
        JSON.stringify(challenge)
    );

    renderSavingChallenge();
}

function renderSavingChallenge() {
    const goalInput = document.getElementById("savingGoal");
    const savedInput = document.getElementById("savedAmount");
    const progressBar = document.getElementById("savingProgressBar");
    const progressText = document.getElementById("savingProgressText");

    if (!goalInput || !savedInput || !progressBar || !progressText) {
        return;
    }

    let challenge = null;

    try {
        challenge = JSON.parse(
            localStorage.getItem(MM_SAVING_CHALLENGE_KEY)
        );
    } catch (error) {
        challenge = null;
    }

    if (!challenge ||
        !Number.isFinite(challenge.goal) || challenge.goal <= 0 ||
        !Number.isFinite(challenge.saved) || challenge.saved < 0) {
        progressBar.style.width = "0%";
        progressText.textContent = "Set your saving goal to begin!";
        renderAchievementBadges(0);
        return;
    }

    goalInput.value = challenge.goal;
    savedInput.value = challenge.saved;

    const percentage = (challenge.saved / challenge.goal) * 100;
    const displayPercentage = Math.round(percentage);
    const barPercentage = Math.min(percentage, 100);

    progressBar.style.width = barPercentage + "%";

    progressText.textContent =
        "Saved ₹" + challenge.saved.toLocaleString("en-IN") +
        " out of ₹" + challenge.goal.toLocaleString("en-IN") +
        " (" + displayPercentage + "% completed)";

    renderAchievementBadges(percentage);
}

function renderAchievementBadges(percentage) {
    const badgeContainer = document.getElementById("achievementBadges");

    if (!badgeContainer) return;

    const badges = [
        {
            name: "🌱 Beginner Saver",
            unlocked: percentage >= 50
        },
        {
            name: "⭐ Smart Saver",
            unlocked: percentage >= 100
        },
        {
            name: "🏆 Saving Champion",
            unlocked: percentage >= 150
        }
    ];

    badgeContainer.innerHTML = "";

    badges.forEach(function(badge) {
        const span = document.createElement("span");

        span.className = badge.unlocked
            ? "achievement-badge unlocked"
            : "achievement-badge locked";

        span.textContent = badge.name +
            (badge.unlocked ? " ✓" : " 🔒");

        badgeContainer.appendChild(span);
    });
}

// Restore saved challenge when page opens
renderSavingChallenge();

// ===== END MONEY MIND SAVING CHALLENGE =====


// ===== MONEY MIND BILL REMINDER =====

const MM_BILL_KEY = "moneyMindBills";

function getBills() {
    try {
        return JSON.parse(localStorage.getItem(MM_BILL_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveBills(bills) {
    localStorage.setItem(MM_BILL_KEY, JSON.stringify(bills));
}

function addBill() {
    const nameInput = document.getElementById("billName");
    const amountInput = document.getElementById("billAmount");
    const dateInput = document.getElementById("billDueDate");

    const name = nameInput.value.trim();
    const amount = Number(amountInput.value);
    const dueDate = dateInput.value;

    if (!name || !Number.isFinite(amount) || amount <= 0 || !dueDate) {
        alert("Please enter a valid bill name, amount and due date.");
        return;
    }

    const bills = getBills();

    bills.push({
        id: Date.now().toString(),
        name: name,
        amount: amount,
        dueDate: dueDate,
        paid: false
    });

    saveBills(bills);

    nameInput.value = "";
    amountInput.value = "";
    dateInput.value = "";

    renderBills();
}

function renderBills() {
    const billList = document.getElementById("billList");
    const totalBills = document.getElementById("totalBills");
    const pendingAmount = document.getElementById("pendingBillAmount");

    if (!billList || !totalBills || !pendingAmount) return;

    const bills = getBills();

    totalBills.textContent = bills.length;

    const pending = bills
        .filter(bill => !bill.paid)
        .reduce((sum, bill) => sum + Number(bill.amount), 0);

    pendingAmount.textContent = "₹" + pending.toFixed(2);

    billList.replaceChildren();

    if (bills.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No bills added yet.";
        billList.appendChild(message);
        return;
    }

    bills.forEach(function(bill) {
        const card = document.createElement("div");
        card.className = "bill-card";

        const heading = document.createElement("h4");
        heading.textContent = bill.name;

        const amount = document.createElement("p");
        amount.textContent = "Amount: ₹" + Number(bill.amount).toFixed(2);

        const date = document.createElement("p");
        date.textContent = "Due Date: " + bill.dueDate;

        const status = document.createElement("p");
        status.textContent = bill.paid ? "Status: Paid" : "Status: Pending";
        status.className = bill.paid ? "bill-paid" : "bill-pending";

        const paidButton = document.createElement("button");
        paidButton.type = "button";
        paidButton.textContent = bill.paid ? "Mark Pending" : "Mark Paid";
        paidButton.addEventListener("click", function() {
            toggleBillPaid(bill.id);
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            editBill(bill.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function() {
            deleteBill(bill.id);
        });

        card.appendChild(heading);
        card.appendChild(amount);
        card.appendChild(date);
        card.appendChild(status);
        card.appendChild(paidButton);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        billList.appendChild(card);
    });
}

function toggleBillPaid(id) {
    const bills = getBills();

    const bill = bills.find(item => item.id === id);

    if (!bill) return;

    bill.paid = !bill.paid;

    saveBills(bills);
    renderBills();
}

function editBill(id) {
    const bills = getBills();
    const bill = bills.find(item => item.id === id);

    if (!bill) return;

    const newName = prompt("Enter bill name:", bill.name);
    if (newName === null) return;

    const newAmount = prompt("Enter bill amount:", bill.amount);
    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!newName.trim() || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid bill details.");
        return;
    }

    bill.name = newName.trim();
    bill.amount = amount;

    saveBills(bills);
    renderBills();
}

function deleteBill(id) {
    if (!confirm("Are you sure you want to delete this bill?")) return;

    const bills = getBills().filter(item => item.id !== id);

    saveBills(bills);
    renderBills();
}

// Display saved bills when the page opens
renderBills();

// ===== END MONEY MIND BILL REMINDER =====
