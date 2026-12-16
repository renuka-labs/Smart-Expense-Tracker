const API_URL = "http://127.0.0.1:8000";
let categoryChart = null;
let monthlyChart = null;

// Load expenses when dashboard opens
document.addEventListener("DOMContentLoaded", () => {
    loadExpenses();
});

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Show messages
function showMessage(message, success = true) {
    const messageBox = document.getElementById("form-message");

    messageBox.textContent = message;
    messageBox.style.color = success ? "green" : "red";
}

// Load all expenses
async function loadExpenses() {
    try {
        const response = await fetch(`${API_URL}/expenses`);

        if (!response.ok) {
            throw new Error("Could not load expenses");
        }

        const data = await response.json();

        displayExpenses(data.expenses);
        updateSummary(data.expenses);
        renderCharts(data.expenses);
        updateMonthlySummary(data.expenses);

    } catch (error) {
        console.error(error);
        showMessage("Unable to connect to backend.", false);
    }
}

// Update dashboard summary
function updateSummary(expenses) {
    const total = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    const count = expenses.length;
    const average = count > 0 ? total / count : 0;

    document.getElementById("total-expenses").textContent =
        formatCurrency(total);

    document.getElementById("total-transactions").textContent =
        count;

    document.getElementById("average-expense").textContent =
        formatCurrency(average);
}

// Generate Expense Analytics Charts
function renderCharts(expenses) {

    // Category-wise expense totals
    const categoryTotals = {};

    expenses.forEach(expense => {
        const category = expense.category;
        categoryTotals[category] =
            (categoryTotals[category] || 0) +
            Number(expense.amount);
    });

    // Destroy previous category chart
    if (categoryChart) {
        categoryChart.destroy();
    }

    const categoryCanvas =
        document.getElementById("categoryChart");

    categoryChart = new Chart(categoryCanvas, {
        type: "pie",

        data: {
            labels: Object.keys(categoryTotals),

            datasets: [{
                label: "Expenses",
                data: Object.values(categoryTotals),
                backgroundColor: [
                    "#2563eb",
                    "#16a34a",
                    "#f59e0b",
                    "#dc2626",
                    "#9333ea",
                    "#0891b2",
                    "#64748b"
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });


    // Monthly expense totals
    const monthlyTotals = {};

    expenses.forEach(expense => {
        const month = expense.expense_date.substring(0, 7);

        monthlyTotals[month] =
            (monthlyTotals[month] || 0) +
            Number(expense.amount);
    });

    // Destroy previous monthly chart
    if (monthlyChart) {
        monthlyChart.destroy();
    }

    const monthlyCanvas =
        document.getElementById("monthlyChart");

    monthlyChart = new Chart(monthlyCanvas, {
        type: "bar",

        data: {
            labels: Object.keys(monthlyTotals),

            datasets: [{
                label: "Monthly Expenses (₹)",
                data: Object.values(monthlyTotals),
                backgroundColor: "#2563eb",
                borderRadius: 6
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


// Escape text before displaying it in HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Display expenses in table
function displayExpenses(expenses) {
    const expenseList = document.getElementById("expense-list");

    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        expenseList.innerHTML = `
            <tr>
                <td colspan="5">No expenses found.</td>
            </tr>
        `;
        return;
    }

    expenses.forEach(expense => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(expense.title)}</td>
            <td>${formatCurrency(expense.amount)}</td>
            <td>${escapeHTML(expense.category)}</td>
            <td>${escapeHTML(expense.expense_date)}</td>
            <td>
                <button class="edit-btn"
                    data-action="edit"
                    data-id="${escapeHTML(expense._id)}">
                    Edit
                </button>

                <button class="delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(expense._id)}">
                    Delete
                </button>
            </td>
        `;

        expenseList.appendChild(row);
    });
}

// Add expense
document.getElementById("expense-form").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const expense = {
            title: document.getElementById("title").value.trim(),
            amount: Number(document.getElementById("amount").value),
            category: document.getElementById("category").value,
            expense_date: document.getElementById("expense-date").value,
            description: document.getElementById("description").value.trim()
        };

        try {
            const response = await fetch(`${API_URL}/add-expense`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(expense)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Unable to add expense");
            }

            showMessage("Expense added successfully!");

            this.reset();

            loadExpenses();

        } catch (error) {
            showMessage(error.message, false);
        }
    }
);

// Edit and delete buttons
document.getElementById("expense-list").addEventListener(
    "click",
    async function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const expenseId = button.dataset.id;

        if (button.dataset.action === "delete") {
            await deleteExpense(expenseId);
        }

        if (button.dataset.action === "edit") {
            await editExpense(expenseId);
        }
    }
);

// Delete expense
async function deleteExpense(expenseId) {

    if (!confirm("Are you sure you want to delete this expense?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/delete-expense/${expenseId}`,
            { method: "DELETE" }
        );

        const data = await response.json();

        if (!response.ok || data.message !== "Expense deleted successfully!") {
            throw new Error(data.message || "Delete failed");
        }

        showMessage("Expense deleted successfully!");

        await loadExpenses();

    } catch (error) {
        showMessage(error.message, false);
    }
}

// Edit expense
async function editExpense(expenseId) {

    try {
        const response = await fetch(`${API_URL}/expenses`);

        if (!response.ok) {
            throw new Error("Unable to fetch expenses");
        }

        const data = await response.json();

        const expense = data.expenses.find(
            item => item._id === expenseId
        );

        if (!expense) {
            throw new Error("Expense not found");
        }

        const title = prompt("Enter expense title:", expense.title);
        if (title === null) return;

        const amount = prompt("Enter amount:", expense.amount);
        if (amount === null) return;

        const category = prompt("Enter category:", expense.category);
        if (category === null) return;

        const expenseDate = prompt(
            "Enter date (YYYY-MM-DD):",
            expense.expense_date
        );
        if (expenseDate === null) return;

        const description = prompt(
            "Enter description:",
            expense.description
        );
        if (description === null) return;

        if (!title.trim() || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0 || !category.trim() ||
            !/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
            throw new Error("Please enter valid expense details.");
        }

        const updatedExpense = {
            title: title.trim(),
            amount: Number(amount),
            category: category.trim(),
            expense_date: expenseDate,
            description: description.trim()
        };

        const updateResponse = await fetch(
            `${API_URL}/update-expense/${expenseId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedExpense)
            }
        );

        const result = await updateResponse.json();

        if (!updateResponse.ok ||
            result.message !== "Expense updated successfully!") {
            throw new Error(result.message || "Update failed");
        }

        showMessage("Expense updated successfully!");

        await loadExpenses();

    } catch (error) {
        showMessage(error.message, false);
    }
}

function updateMonthlySummary(expenses) {

    const monthFilter =
        document.getElementById("monthFilter");

    const selectedMonth =
        monthFilter.value;

    const monthlyExpenses = selectedMonth
        ? expenses.filter(expense =>
            expense.expense_date.startsWith(selectedMonth)
          )
        : expenses;

    const total = monthlyExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    document.getElementById("monthlyTotal").textContent =
        formatCurrency(total);

    document.getElementById("monthlyCount").textContent =
        "Total Transactions: " + monthlyExpenses.length;
}

document.getElementById("monthFilter").addEventListener(
    "change",
    async function() {
        try {
            const response = await fetch(`${API_URL}/expenses`);
            const data = await response.json();

            updateMonthlySummary(data.expenses);
        } catch (error) {
            console.error(error);
        }
    }
);

// Download Expense Report as CSV

document.getElementById("downloadCsv").addEventListener(
    "click",
    async function() {

        try {
            const response = await fetch(`${API_URL}/expenses`);

            if (!response.ok) {
                throw new Error("Unable to fetch expenses");
            }

            const data = await response.json();
            const expenses = data.expenses;

            if (expenses.length === 0) {
                alert("No expenses available to download!");
                return;
            }

            const headers = [
                "Title",
                "Amount",
                "Category",
                "Date",
                "Description"
            ];

            const escapeCSV = value => {
                const text = String(value ?? "");
                return `"${text.replace(/"/g, '""')}"`;
            };

            const rows = expenses.map(expense => [
                expense.title,
                expense.amount,
                expense.category,
                expense.expense_date,
                expense.description
            ]);

            const csvContent = [
                headers.map(escapeCSV).join(","),
                ...rows.map(row => row.map(escapeCSV).join(","))
            ].join("\r\n");

            const blob = new Blob(
                ["\uFEFF" + csvContent],
                { type: "text/csv;charset=utf-8;" }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "Smart_Expense_Report.csv";

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

            alert("Expense report downloaded successfully!");

        } catch (error) {
            console.error(error);
            alert("Unable to download expense report.");
        }
    }
);

// Download Expense Report as PDF

document.getElementById("downloadPdf").addEventListener(
    "click",
    async function() {

        try {
            const response = await fetch(`${API_URL}/expenses`);

            if (!response.ok) {
                throw new Error("Unable to fetch expenses");
            }

            const data = await response.json();
            const expenses = data.expenses;

            if (expenses.length === 0) {
                alert("No expenses available!");
                return;
            }

            if (!window.jspdf) {
                throw new Error("PDF library not loaded. Check internet connection.");
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Report heading
            doc.setFontSize(20);
            doc.text("Smart Expense Tracker", 20, 20);

            doc.setFontSize(12);
            doc.text("Expense Report", 20, 30);

            // Calculate total
            const total = expenses.reduce(
                (sum, expense) => sum + Number(expense.amount),
                0
            );

            doc.text(
                `Total Expenses: Rs. ${total.toFixed(2)}`,
                20,
                42
            );

            doc.text(
                `Total Transactions: ${expenses.length}`,
                20,
                52
            );

            // Table headings
            let y = 70;

            doc.setFontSize(10);
            doc.setFont(undefined, "bold");

            doc.text("Title", 15, y);
            doc.text("Amount", 85, y);
            doc.text("Category", 115, y);
            doc.text("Date", 165, y);

            y += 10;

            doc.setFont(undefined, "normal");

            expenses.forEach(expense => {

                if (y > 275) {
                    doc.addPage();
                    y = 20;
                }

                doc.text(
                    String(expense.title).substring(0, 30),
                    15,
                    y
                );

                doc.text(
                    `Rs. ${Number(expense.amount).toFixed(2)}`,
                    85,
                    y
                );

                doc.text(
                    String(expense.category).substring(0, 20),
                    115,
                    y
                );

                doc.text(
                    String(expense.expense_date),
                    165,
                    y
                );

                y += 10;
            });

            // Save PDF
            doc.save("Smart_Expense_Report.pdf");

            alert("PDF downloaded successfully!");

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }
);
