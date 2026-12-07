// ==========================================
// UNIQUE NUELLA - EMPLOYER DEMO
// READ-ONLY DEMONSTRATION DASHBOARD
// ==========================================

let demoProducts = [];
let demoTransactions = [];

// ==========================================
// AUTOMATIC ANONYMOUS DEMO ACCESS
// ==========================================

async function startDemo() {
    const { data, error } =
        await demoSupabaseClient.auth.signInAnonymously();

    if (error) {
        console.error("Demo login failed:", error.message);
        showError("Unable to open the demo. Please try again later.");
        return;
    }

    await loadDemoData();
}

// ==========================================
// LOAD PRODUCTS
// ==========================================

async function loadDemoProducts() {
    const { data, error } = await demoSupabaseClient
        .from("products")
        .select("id, name, balance, created_at")
        .order("name");

    if (error) {
        console.error(error);
        return;
    }

    demoProducts = data || [];
    renderDemoProducts();
    updateDemoTotal();
}

// ==========================================
// LOAD TRANSACTIONS
// ==========================================

async function loadDemoTransactions() {
    const { data, error } = await demoSupabaseClient
        .from("transactions")
        .select(`
            id,
            product_id,
            customer,
            movement_type,
            quantity,
            balance,
            transaction_date,
            created_date,
            products(name)
        `)
        .order("created_date", { ascending: false });

    if (error) {
        console.error(error);
        return;
    }

    demoTransactions = data || [];
    renderDemoTransactions();
}

// ==========================================
// LOAD ALL DEMO DATA
// ==========================================

async function loadDemoData() {
    await loadDemoProducts();
    await loadDemoTransactions();
}

// ==========================================
// TOTAL PRODUCTS
// ==========================================

function updateDemoTotal() {
    const total = document.getElementById("totalProducts");

    if (total) {
        total.textContent = demoProducts.length;
    }
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderDemoProducts() {
    const container = document.getElementById("productsList");

    if (!container) return;

    container.innerHTML = "";

    demoProducts.forEach(product => {
        container.innerHTML += `
            <tr>
                <td>${escapeDemoText(product.name)}</td>
                <td>${product.balance}</td>
            </tr>
        `;
    });
}

// ==========================================
// DISPLAY TRANSACTION HISTORY
// ==========================================

function renderDemoTransactions() {
    const table = document.getElementById("stockRecords");

    if (!table) return;

    table.innerHTML = "";

    demoTransactions.forEach(transaction => {
        const productName =
            transaction.products?.name || "Unknown Product";

        const goodsIn =
            transaction.movement_type === "IN"
                ? transaction.quantity
                : "-";

        const goodsOut =
            transaction.movement_type === "OUT"
                ? transaction.quantity
                : "-";

        table.innerHTML += `
            <tr>
                <td>${escapeDemoText(transaction.transaction_date || "")}</td>
                <td>${escapeDemoText(productName)}</td>
                <td>${escapeDemoText(transaction.customer || "")}</td>
                <td>${goodsIn}</td>
                <td>${goodsOut}</td>
                <td>${transaction.balance}</td>
            </tr>
        `;
    });
}

// ==========================================
// PRODUCT SEARCH
// ==========================================

function searchDemoProducts() {
    const search = document
        .getElementById("productSearch")
        ?.value.toLowerCase() || "";

    const container = document.getElementById("productsList");

    if (!container) return;

    const filtered = demoProducts.filter(product =>
        product.name.toLowerCase().includes(search)
    );

    container.innerHTML = "";

    filtered.forEach(product => {
        container.innerHTML += `
            <tr>
                <td>${escapeDemoText(product.name)}</td>
                <td>${product.balance}</td>
            </tr>
        `;
    });
}

// ==========================================
// TRANSACTION SEARCH
// ==========================================

function searchDemoTransactions() {
    const search = document
        .getElementById("historySearch")
        ?.value.toLowerCase() || "";

    const filtered = demoTransactions.filter(transaction => {
        const productName =
            transaction.products?.name || "";

        const customer =
            transaction.customer || "";

        return (
            productName.toLowerCase().includes(search) ||
            customer.toLowerCase().includes(search)
        );
    });

    const table = document.getElementById("stockRecords");

    if (!table) return;

    table.innerHTML = "";

    filtered.forEach(transaction => {
        const productName =
            transaction.products?.name || "Unknown Product";

        table.innerHTML += `
            <tr>
                <td>${escapeDemoText(transaction.transaction_date || "")}</td>
                <td>${escapeDemoText(productName)}</td>
                <td>${escapeDemoText(transaction.customer || "")}</td>
                <td>${transaction.movement_type === "IN" ? transaction.quantity : "-"}</td>
                <td>${transaction.movement_type === "OUT" ? transaction.quantity : "-"}</td>
                <td>${transaction.balance}</td>
            </tr>
        `;
    });
}

// ==========================================
// SAFE TEXT DISPLAY
// ==========================================

function escapeDemoText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// ERROR MESSAGE
// ==========================================

function showError(message) {
    const container = document.getElementById("demoMessage");

    if (container) {
        container.textContent = message;
    } else {
        alert(message);
    }
}

// ==========================================
// START DEMO
// ==========================================

document.addEventListener("DOMContentLoaded", startDemo);