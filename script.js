// ==========================================
// UNIQUE NUELLA STOCK MANAGEMENT SYSTEM
// SUPABASE VERSION WITH EDIT & DELETE
// ==========================================

let products = [];
let transactions = [];
let currentRole = null;

// ==========================================
// CHECK LOGIN AND USER ROLE
// ==========================================

async function checkUserAccess() {
    const { data: sessionData, error: sessionError } =
        await supabaseClient.auth.getSession();

    if (sessionError || !sessionData.session) {
        window.location.href = "login.html";
        return false;
    }

    const userId = sessionData.session.user.id;

    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("full_name, role")
        .eq("id", userId)
        .single();

    if (error || !profile) {
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
        return false;
    }

    if (!["admin", "viewer"].includes(profile.role)) {
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
        return false;
    }

    currentRole = profile.role;

    if (currentRole === "viewer") {
        document.getElementById("productForm")?.remove();
        document.getElementById("stockForm")?.remove();
    }

    addLogoutButton();

    return true;
}

// ==========================================
// LOGOUT BUTTON
// ==========================================

function addLogoutButton() {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "Logout";
    button.className = "login-button";
    button.style.marginTop = "15px";

    button.addEventListener("click", async function () {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Could not log out: " + error.message);
            return;
        }

        window.location.href = "login.html";
    });

    document.body.appendChild(button);
}

// ==========================================
// LOAD PRODUCTS
// ==========================================

async function loadProducts() {
    const { data, error } = await supabaseClient
        .from("products")
        .select("id, name, balance, created_at")
        .order("name", { ascending: true });

    if (error) {
        alert("Could not load products: " + error.message);
        return;
    }

    products = data || [];

    renderProducts();
    updateDashboard();
    searchProductBalance();
}

// ==========================================
// ADD NEW PRODUCT
// ==========================================

async function addProduct(event) {
    event.preventDefault();

    if (currentRole !== "admin") {
        alert("Only administrators can add products.");
        return;
    }

    const input = document.getElementById("productName");
    const name = input.value.trim();

    if (!name) {
        alert("Enter a product name.");
        return;
    }

    const exists = products.some(
        product => product.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("Product already exists.");
        return;
    }

    const { error } = await supabaseClient
        .from("products")
        .insert({ name: name });

    if (error) {
        alert("Could not add product: " + error.message);
        return;
    }

    input.value = "";

    await loadProducts();

    alert("Product added successfully!");
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderProducts() {
    const select = document.getElementById("productSelect");

    if (!select) return;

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

    if (!input || !suggestions || !select) return;

    const search = input.value.trim().toLowerCase();

    select.value = "";
    suggestions.innerHTML = "";

    if (!search) return;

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

        button.addEventListener("click", function () {
            select.value = product.id;
            input.value = product.name;
            suggestions.innerHTML = "";
        });

        suggestions.appendChild(button);
    });
}

// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {
    const total = document.getElementById("totalProducts");

    if (total) {
        total.textContent = products.length;
    }
}

// ==========================================
// RECORD GOODS IN AND GOODS OUT
// ==========================================

async function recordTransaction(event) {
    event.preventDefault();

    if (currentRole !== "admin") {
        alert("Only administrators can record transactions.");
        return;
    }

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
        item => item.id === productId
    );

    if (!product) {
        alert("Please search for and select a product.");
        return;
    }

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        alert("Enter a valid quantity.");
        return;
    }

    if (!["IN", "OUT"].includes(movement)) {
        alert("Choose Goods IN or Goods OUT.");
        return;
    }

    if (!date) {
        alert("Please select a transaction date.");
        return;
    }

    const submitButton = event.submitter;

    if (submitButton) {
        submitButton.disabled = true;
    }

    try {
        const { data, error } = await supabaseClient.rpc(
            "record_stock_transaction",
            {
                p_product_id: productId,
                p_movement_type: movement,
                p_quantity: quantity,
                p_customer: customer || null,
                p_transaction_date: date
            }
        );

        if (error) throw error;

        document.getElementById("stockForm").reset();

        const suggestions =
            document.getElementById("productSuggestions");

        if (suggestions) suggestions.innerHTML = "";

        await loadProducts();
        await loadTransactions();

        alert(
            "Transaction saved successfully! New balance: " +
            data.new_balance
        );

    } catch (error) {
        alert("Transaction failed: " + error.message);

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
}

// ==========================================
// SEARCH PRODUCT BALANCE
// ==========================================

function searchProductBalance() {
    const input = document.getElementById("balanceSearch");
    const result = document.getElementById("balanceResult");

    if (!input || !result) return;

    const search = input.value.trim().toLowerCase();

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
// LOAD TRANSACTIONS FROM SUPABASE
// ==========================================

async function loadTransactions() {
    const { data, error } = await supabaseClient
        .from("transactions")
        .select(`
            id,
            product_id,
            movement_type,
            quantity,
            balance_after,
            transaction_date,
            created_at,
            customer,
            products(name)
        `)
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false });

    if (error) {
        alert("Could not load transaction history: " + error.message);
        return;
    }

    transactions = (data || []).map(transaction => ({
        id: transaction.id,
        productId: transaction.product_id,
        product: transaction.products?.name || "Unknown product",
        movementType: transaction.movement_type,
        quantity: transaction.quantity,
        customer: transaction.customer || "",
        date: transaction.transaction_date,
        incoming: transaction.movement_type === "IN"
            ? transaction.quantity : 0,
        outgoing: transaction.movement_type === "OUT"
            ? transaction.quantity : 0,
        balance: transaction.balance_after
    }));

    renderTransactions();
}

// ==========================================
// EDIT TRANSACTION
// ==========================================

async function editTransaction(transactionId) {
    if (currentRole !== "admin") {
        alert("Only administrators can edit transactions.");
        return;
    }

    const transaction = transactions.find(
        item => item.id === transactionId
    );

    if (!transaction) {
        alert("Transaction not found.");
        return;
    }

    const movement = prompt(
        "Enter movement type: IN or OUT",
        transaction.movementType
    );

    if (movement === null) return;

    const correctedMovement = movement.trim().toUpperCase();

    if (!["IN", "OUT"].includes(correctedMovement)) {
        alert("Please enter IN or OUT.");
        return;
    }

    const quantityInput = prompt(
        "Enter the correct quantity:",
        String(transaction.quantity)
    );

    if (quantityInput === null) return;

    const correctedQuantity = Number(quantityInput);

    if (
        !Number.isSafeInteger(correctedQuantity) ||
        correctedQuantity <= 0
    ) {
        alert("Quantity must be a positive whole number.");
        return;
    }

    const customer = prompt(
        "Enter the correct buyer/customer name:",
        transaction.customer
    );

    if (customer === null) return;

    const date = prompt(
        "Enter transaction date (YYYY-MM-DD):",
        transaction.date
    );

    if (date === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        alert("Please enter the date in YYYY-MM-DD format.");
        return;
    }

    const confirmed = confirm(
        "Save these corrections?\n\n" +
        "Product: " + transaction.product + "\n" +
        "Movement: " + correctedMovement + "\n" +
        "Quantity: " + correctedQuantity + "\n" +
        "Buyer: " + (customer.trim() || "-") + "\n" +
        "Date: " + date
    );

    if (!confirmed) return;

    try {
        const { data, error } = await supabaseClient.rpc(
            "edit_stock_transaction",
            {
                p_transaction_id: transactionId,
                p_movement_type: correctedMovement,
                p_quantity: correctedQuantity,
                p_customer: customer.trim() || null,
                p_transaction_date: date
            }
        );

        if (error) throw error;

        await loadProducts();
        await loadTransactions();

        alert(
            "Transaction corrected successfully!\nNew stock balance: " +
            data.new_balance
        );

    } catch (error) {
        alert("Could not edit transaction: " + error.message);
    }
}

// ==========================================
// DELETE TRANSACTION
// ==========================================

async function deleteTransaction(transactionId) {
    if (currentRole !== "admin") {
        alert("Only administrators can delete transactions.");
        return;
    }

    const transaction = transactions.find(
        item => item.id === transactionId
    );

    if (!transaction) {
        alert("Transaction not found.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?\n\n" +
        "Product: " + transaction.product + "\n" +
        "Movement: " + transaction.movementType + "\n" +
        "Quantity: " + transaction.quantity + "\n" +
        "Buyer: " + (transaction.customer || "-") + "\n\n" +
        "The stock balance will be recalculated."
    );

    if (!confirmed) return;

    try {
        const { data, error } = await supabaseClient.rpc(
            "delete_stock_transaction",
            {
                p_transaction_id: transactionId
            }
        );

        if (error) throw error;

        await loadProducts();
        await loadTransactions();

        alert(
            "Transaction deleted successfully!\nNew stock balance: " +
            data.new_balance
        );

    } catch (error) {
        alert("Could not delete transaction: " + error.message);
    }
}

// ==========================================
// DISPLAY TRANSACTION HISTORY
// ==========================================

function renderTransactions() {
    const table = document.getElementById("stockRecords");

    if (!table) return;

    const searchInput = document.getElementById("search");

    const search = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    table.innerHTML = "";

    const filteredTransactions = transactions.filter(transaction =>
        transaction.product.toLowerCase().includes(search) ||
        transaction.customer.toLowerCase().includes(search) ||
        transaction.movementType.toLowerCase().includes(search)
    );

    filteredTransactions.forEach(transaction => {
        const row = document.createElement("tr");

        const values = [
            transaction.date,
            transaction.product,
            transaction.customer || "-",
            transaction.incoming,
            transaction.outgoing,
            transaction.balance
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        // ACTIONS COLUMN
        const actionCell = document.createElement("td");

        if (currentRole === "admin") {
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.className = "edit-button";
            editButton.style.margin = "3px";
            editButton.addEventListener("click", () => {
                editTransaction(transaction.id);
            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.style.margin = "3px";
            deleteButton.addEventListener("click", () => {
                deleteTransaction(transaction.id);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);
        } else {
            actionCell.textContent = "View only";
        }

        row.appendChild(actionCell);
        table.appendChild(row);
    });

    if (filteredTransactions.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No transactions found.";

        row.appendChild(cell);
        table.appendChild(row);
    }
}

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

async function initializeApp() {
    const hasAccess = await checkUserAccess();

    if (!hasAccess) return;

    const productSelect = document.getElementById("productSelect");

    if (productSelect) {
        productSelect.required = false;
    }

    document.getElementById("productSearch")
        ?.addEventListener("input", searchProducts);

    document.getElementById("balanceSearch")
        ?.addEventListener("input", searchProductBalance);

    document.getElementById("search")
        ?.addEventListener("input", renderTransactions);

    document.getElementById("productForm")
        ?.addEventListener("submit", addProduct);

    document.getElementById("stockForm")
        ?.addEventListener("submit", recordTransaction);

    await loadProducts();
    await loadTransactions();
}

initializeApp();