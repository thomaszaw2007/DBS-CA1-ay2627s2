let allProducts = [];

document.addEventListener("DOMContentLoaded", () => {
    const username = localStorage.getItem("username") || "User";

    document.getElementById("navUsername").textContent = username;

    if (!localStorage.getItem("token")) {
        window.location.href = "/auth/login";
        return;
    }

    loadProducts();
});

async function loadProducts() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch("/api/product/retrieve/all", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            allProducts = data.products;
            renderProducts(allProducts);
        } else {
            showError(data.message);
        }

    } catch (err) {
        showError("Failed to load products.");
    }
}

// Display product cards
function renderProducts(products) {
    const grid = document.getElementById("productGrid");

    document.getElementById("productCount").textContent =
        `Showing ${products.length} products`;

    grid.replaceChildren();

    if (!products.length) {
        grid.textContent = "No products found.";
        return;
    }

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        // Static card structure
        card.innerHTML = `
            <div class="product-image-wrapper">
                <div class="product-image-placeholder">🍶</div>
                <span class="product-type-badge"></span>
            </div>
            <div class="product-body">
                <div class="product-name"></div>
                <div class="product-description"></div>
                <div class="product-country"></div>
                <div class="product-meta">
                    <span class="product-price"></span>
                    <span class="product-stock"></span>
                </div>
                <button class="btn-review view-button">
                    View Reviews & Comments
                </button>
                <button class="btn-review write-button">
                    Write a Review
                </button>
            </div>
        `;

        card.querySelector(".product-name").textContent =
            product.name;

        card.querySelector(".product-description").textContent =
            product.description || "No description available.";

        card.querySelector(".product-type-badge").textContent =
            product.productType || "Bottle";

        card.querySelector(".product-country").textContent =
            `Made in ${product.country || "N/A"}`;

        card.querySelector(".product-price").textContent =
            `S$${Number(product.unitPrice).toFixed(2)}`;

        const stock = Number(product.stockQuantity);
        const stockLabel = card.querySelector(".product-stock");

        stockLabel.textContent =
            stock === 0 ? "Out of Stock" : `${stock} in stock`;

        if (stock === 0) {
            stockLabel.classList.add("out");
        } else if (stock < 20) {
            stockLabel.classList.add("low");
        }

        const viewButton = card.querySelector(".view-button");

        viewButton.style.marginBottom = "8px";

        viewButton.addEventListener("click", () => {
            window.location.href =
                `/product/retrieve/detail/?id=${product.id}`;
        });

        card.querySelector(".write-button")
            .addEventListener("click", () => {
                goToReview(product.id, product.name);
            });

        grid.appendChild(card);
    });
}

// Search, filter and sort products
function filterProducts() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const category = document.getElementById("categoryFilter").value;
    const sort = document.getElementById("sortFilter").value;

    const filtered = allProducts.filter(product => {
        const matchesSearch =
            (product.name || "").toLowerCase().includes(search) ||
            (product.description || "").toLowerCase().includes(search);

        const matchesCategory =
            !category || product.productType === category;

        return matchesSearch && matchesCategory;
    });

    if (sort === "price-asc") {
        filtered.sort((a, b) => a.unitPrice - b.unitPrice);
    } else if (sort === "price-desc") {
        filtered.sort((a, b) => b.unitPrice - a.unitPrice);
    } else if (sort === "name-asc") {
        filtered.sort((a, b) =>
            (a.name || "").localeCompare(b.name || "")
        );
    }

    renderProducts(filtered);
}

// Navigate to review creation
function goToReview(productId, productName) {
    localStorage.setItem("selectedProductId", productId);
    localStorage.setItem("selectedProductName", productName);

    window.location.href = "/review/create";
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}

function showError(message) {
    const element = document.getElementById("message");

    element.textContent = message;
    element.className = "message error";
}