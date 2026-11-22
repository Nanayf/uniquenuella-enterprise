// ==========================================
// UNIQUE NUELLA STOCK MANAGEMENT SYSTEM
// ==========================================

// LOAD SAVED DATA
let products = JSON.parse(
    localStorage.getItem("uniqueNuellaProducts") || "[]"
);

let transactions = JSON.parse(
    localStorage.getItem("uniqueNuellaTransactions") || "[]"
);

// ==========================================
// SAVE DATA
// ==========================================

function saveData() {
    localStorage.setItem(
        "uniqueNuellaProducts",
        JSON.stringify(products)
    );

    localStorage.setItem(
        "uniqueNuellaTransactions",
        JSON.stringify(transactions)
    );
}

// ==========================================
// ADD NEW PRODUCT
// ==========================================

function addProduct() {

    const input = document.getElementById("productName");
    const name = input.value.trim();

    if (!name) {
        alert("Enter a product name.");
        return;
    }

    const exists = products.some(
        p => p.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("Product already exists.");
        return;
    }

    products.push({
        id: Date.now().toString(),
        name: name,
        balance: 0
    });

    saveData();

    input.value = "";

    renderProducts();
    updateDashboard();

    alert("Product added successfully!");
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderProducts() {

    const select = document.getElementById("productSelect");

    select.innerHTML = '<option value="">Select product</option>';

    products.forEach(product => {

        const option = document.createElement("option");

        option.value = product.id;
        option.textContent = product.name;

        select.appendChild(option);
    });
}

// ==========================================
// SEARCHABLE PRODUCT SELECTOR
// ==========================================

function searchProducts() {

    const input = document.getElementById("productSearch");
    const suggestions = document.getElementById("productSuggestions");
    const select = document.getElementById("productSelect");

    const search = input.value.trim().toLowerCase();

    // Clear previous selection when searching again
    select.value = "";

    suggestions.innerHTML = "";

    if (!search) {
        return;
    }

    const matches = products.filter(product =>
        product.name.toLowerCase().includes(search)
    );

    if (matches.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No matching products found.";

        suggestions.appendChild(message);

        return;
    }

    matches.forEach(product => {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = product.name;
        button.className = "product-suggestion";

        button.addEventListener("click", function() {

            // Select the actual product
            select.value = product.id;

            // Show selected product name
            input.value = product.name;

            // Remove suggestions
            suggestions.innerHTML = "";

        });

        suggestions.appendChild(button);
    });
}

// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    document.getElementById("totalProducts").textContent =
        products.length;
}

// ==========================================
// RECORD GOODS IN AND GOODS OUT
// ==========================================

document.getElementById("stockForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const productId =
            document.getElementById("productSelect").value;

        const movement =
            document.getElementById("movementType").value;

        const quantity =
            Number(document.getElementById("quantity").value);

        const customer =
            document.getElementById("customer").value.trim();

        const date =
            document.getElementById("date").value;

        const product = products.find(
            p => p.id === productId
        );

        if (!product) {
            alert("Please search and select a product first.");
            return;
        }

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            alert("Enter a valid quantity.");
            return;
        }

        if (!date) {
            alert("Please select a transaction date.");
            return;
        }

        if (movement === "OUT" && quantity > product.balance) {
            alert(
                "Insufficient stock! Available balance: " +
                product.balance
            );
            return;
        }

        // UPDATE PRODUCT BALANCE
        if (movement === "IN") {
            product.balance += quantity;
        } else {
            product.balance -= quantity;
        }

        // SAVE TRANSACTION
        transactions.push({

            id: Date.now().toString() +
                Math.random().toString(16).slice(2),

            productId: product.id,
            product: product.name,

            customer: customer || "-",

            date: date,

            incoming: movement === "IN" ? quantity : 0,

            outgoing: movement === "OUT" ? quantity : 0,

            balance: product.balance

        });

        saveData();

        // CLEAR FORM
        document.getElementById("stockForm").reset();

        document.getElementById("productSuggestions").innerHTML = "";

        // REFRESH SYSTEM
        renderProducts();
        renderTransactions();
        updateDashboard();
        searchProductBalance();

        alert("Transaction saved successfully!");
    }
);

// ==========================================
// SEARCH PRODUCT BALANCE
// ==========================================

function searchProductBalance() {

    const search = document.getElementById("balanceSearch")
        .value.trim().toLowerCase();

    const result = document.getElementById("balanceResult");

    result.innerHTML = "";

    if (!search) {

        result.textContent =
            "Search for a product to view its balance.";

        return;
    }

    const matches = products.filter(product =>
        product.name.toLowerCase().includes(search)
    );

    if (matches.length === 0) {

        result.textContent = "No matching product found.";

        return;
    }

    matches.forEach(product => {

        const card = document.createElement("div");

        card.className = "balance-card";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const balance = document.createElement("p");

        balance.textContent =
            "Current Balance: " + product.balance;

        card.appendChild(name);
        card.appendChild(balance);

        result.appendChild(card);
    });
}

// ==========================================
// STOCK TRANSACTION HISTORY
// ==========================================

function renderTransactions() {

    const table = document.getElementById("stockRecords");

    const search = document.getElementById("search")
        .value.trim().toLowerCase();

    table.innerHTML = "";

    const filteredTransactions = transactions.filter(t =>

        (t.product || "").toLowerCase().includes(search) ||

        (t.customer || "").toLowerCase().includes(search)

    );

    filteredTransactions.forEach(t => {

        const row = document.createElement("tr");

        const values = [
            t.date,
            t.product,
            t.customer,
            t.incoming,
            t.outgoing,
            t.balance
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    if (filteredTransactions.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = "No transactions found.";

        row.appendChild(cell);

        table.appendChild(row);
    }
}

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

function initializeApp() {

    // The product selector is visually hidden,
    // so validation is handled by the submit function.
    document.getElementById("productSelect").required = false;

    document.getElementById("productSearch")
        .addEventListener("input", searchProducts);

    renderProducts();

    updateDashboard();

    renderTransactions();

    searchProductBalance();
}

initializeApp();