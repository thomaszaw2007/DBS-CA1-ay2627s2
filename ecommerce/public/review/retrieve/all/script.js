document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    loadReviews();
});

// Retrieve reviews from the API
async function loadReviews() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch("/api/review/retrieve/all", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            renderReviews(data.reviews);
        } else {
            alert(data.message || "Failed to retrieve reviews.");
        }
    } catch (err) {
        console.error(err);
        alert("Unable to retrieve reviews.");
    }
}

// Display reviews
function renderReviews(reviews) {
    const container = document.getElementById("reviewList");

    if (!container) return;

    container.replaceChildren();

    if (reviews.length === 0) {
        container.textContent =
            "You have not submitted any reviews.";
        return;
    }

    reviews.forEach(review => {
        const card = document.createElement("div");
        card.className = "review-card";

        const product = document.createElement("h3");
        product.textContent = review.productName;

        const rating = document.createElement("p");
        rating.textContent = `Rating: ${review.rating}/5`;

        const comment = document.createElement("p");
        comment.textContent = review.reviewText;

        // Display review creation and update dates
        const createdDate = document.createElement("p");

        createdDate.textContent = review.createdAt
            ? "Posted: " + new Date(review.createdAt).toLocaleString("en-SG")
            : "";

        const updatedDate = document.createElement("p");

        updatedDate.textContent = review.updatedAt
            ? "Last updated: " + new Date(review.updatedAt).toLocaleString("en-SG")
            : "";

        // View product
        const viewLink = document.createElement("a");
        viewLink.textContent = "View Product";
        viewLink.href =
            `/product/retrieve/detail/?id=${review.productId}`;

        // Edit review
        const editLink = document.createElement("a");
        editLink.textContent = "Edit Review";
        editLink.className = "btn-edit";
        editLink.href = `/review/update?id=${review.reviewId}`;

        // Delete review
        const deleteLink = document.createElement("a");
        deleteLink.textContent = "Delete Review";
        deleteLink.className = "btn-delete";
        deleteLink.href = `/review/delete?id=${review.reviewId}`;

        const actions = document.createElement("div");
        actions.className = "review-actions";

        actions.append(
            viewLink, " | ",
            editLink, " | ",
            deleteLink
        );

        card.append(
            product,
            rating,
            comment,
            createdDate,
            updatedDate,
            actions
        );

        container.appendChild(card);
    });
}