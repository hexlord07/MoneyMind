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

window.addBill = addBill;
