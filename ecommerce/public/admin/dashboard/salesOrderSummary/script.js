let sales = [];
let loading = false;

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const role = Number(localStorage.getItem("role"));

    if (!token || role !== 1) {
        window.location.href = "/auth/login";
        return;
    }

    document.getElementById("navUsername").textContent =
        localStorage.getItem("username") || "Admin";

    loadSummary();
});

// Get sales data
async function loadSummary() {
    if (loading) return;

    loading = true;
    sales = [];

    const token = localStorage.getItem("token");

    const filters = new URLSearchParams({
        startDate: document.getElementById("startDate").value,
        endDate: document.getElementById("endDate").value,
        category: document.getElementById("productCategory").value,
        gender: document.getElementById("genderFilter").value,
        status: document.getElementById("statusFilter").value,
        sortBy: document.getElementById("sortBy").value
    });

    const message = document.getElementById("message");

    message.className = "message hidden";

    renderTable([]);
    renderProducts([]);

    const statIds = [
        "statTotalOrders",
        "statTotalRevenue",
        "statTotalCustomers",
        "statAvgOrder"
    ];

    statIds.forEach(id => {
        document.getElementById(id).textContent = "–";
    });

    try {
        const response = await fetch(
            `/api/admin/dashboard/salesOrderSummary?${filters}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            window.location.href = "/auth/login";
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message);
        }

        sales = data.rows;

        renderTable(sales);
        renderProducts(data.productSummary);
        updateStatCards(data.stats);

    } catch (err) {
        message.textContent = err.message || "Failed to load sales data.";
        message.className = "message error";

    } finally {
        loading = false;
    }
}

// Display order records
function renderTable(rows) {
    const tbody = document.getElementById("summaryTableBody");

    tbody.innerHTML = "";

    document.getElementById("resultCount").textContent =
        `${rows.length} results`;

    if (rows.length === 0) {
        showEmptyRow(tbody, 10);
        return;
    }

    rows.forEach(row => {
        addRow(tbody, [
            row.orderId,
            formatDate(row.orderDate),
            row.customerName,
            row.gender,
            row.productName,
            row.category,
            row.quantity,
            formatPrice(row.unitPrice),
            formatPrice(row.totalAmount),
            row.status
        ]);
    });
}

// Display product totals
function renderProducts(products) {
    const tbody = document.getElementById("productSummaryBody");

    tbody.innerHTML = "";

    if (products.length === 0) {
        showEmptyRow(tbody, 5);
        return;
    }

    products.forEach(product => {
        addRow(tbody, [
            product.productName,
            product.category,
            product.totalOrders,
            product.totalQuantity,
            formatPrice(product.totalAmount)
        ]);
    });
}

// Add a table row
function addRow(tbody, values) {
    const tr = document.createElement("tr");

    values.forEach(value => {
        const td = document.createElement("td");
        td.textContent = value ?? "-";
        tr.appendChild(td);
    });

    tbody.appendChild(tr);
}

function showEmptyRow(tbody, columns) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");

    td.colSpan = columns;
    td.textContent = "No records found.";

    tr.appendChild(td);
    tbody.appendChild(tr);
}

// Update statistics
function updateStatCards(stats) {
    document.getElementById("statTotalOrders").textContent =
        stats.totalOrders;

    document.getElementById("statTotalRevenue").textContent =
        formatPrice(stats.totalRevenue);

    document.getElementById("statTotalCustomers").textContent =
        stats.totalCustomers;

    document.getElementById("statAvgOrder").textContent =
        formatPrice(stats.averageOrderValue);
}

// Reset filters
function resetFilters() {
    if (loading) return;

    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";
    document.getElementById("productCategory").value = "";
    document.getElementById("genderFilter").value = "";
    document.getElementById("statusFilter").value = "";
    document.getElementById("sortBy").value = "order_date";

    loadSummary();
}

// Export sales data to CSV
function exportCSV() {
    if (sales.length === 0) {
        alert("No data to export.");
        return;
    }

    const headers = [
        "Order ID",
        "Order Date",
        "Customer",
        "Gender",
        "Product",
        "Category",
        "Quantity",
        "Unit Price",
        "Total Amount",
        "Status"
    ];

    const rows = sales.map(row => [
        row.orderId,
        formatDate(row.orderDate),
        row.customerName,
        row.gender,
        row.productName,
        row.category,
        row.quantity,
        row.unitPrice,
        row.totalAmount,
        row.status
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    const file = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sales_summary.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Format CSV values safely
function escapeCSV(value) {
    let text = String(value ?? "");

    if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
        text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

function formatPrice(price) {
    return `S$${Number(price).toFixed(2)}`;
}

function formatDate(date) {
    return date ? String(date).replace("T", " ").slice(0, 19) : "-";
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}