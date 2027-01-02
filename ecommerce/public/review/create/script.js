document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;
});

// Submit a new review
async function createReview(rating, reviewText) {
    const token = localStorage.getItem("token");
    const productId = Number(
        localStorage.getItem("selectedProductId")
    );

   rating = rating === "" ? null : Number(rating);

    if (!Number.isInteger(productId) || productId <= 0) {
        alert("Please select a product.");
        return;
    }



    try {
        const response = await fetch("/api/review/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                productId,
                rating,
                reviewText: reviewText
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert("Review created successfully!");
            window.location.href = "/review/retrieve/all";
        } else {
            alert(data.message || "Failed to create review.");
        }
    } catch (err) {
        console.error(err);
        alert("Unable to submit review. Please try again.");
    }
}

const productName = localStorage.getItem("selectedProductName");

document.getElementById("productName").textContent =
    productName || "Selected Product";

const form = document.getElementById("reviewForm");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const rating = document.getElementById("rating").value;
    const reviewText = document.getElementById("reviewText").value;

    const button = form.querySelector("button[type='submit']");
    button.disabled = true;

    try {
        await createReview(rating, reviewText);
    } finally {
        button.disabled = false;
    }
});