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

    if (!container) {
        console.error("Review container not found.");
        return;
    }

    container.replaceChildren();

    if (reviews.length === 0) {
        container.textContent = "You have not submitted any reviews.";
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

        // Create edit link
const editLink = document.createElement("a");
editLink.textContent = "Edit Review";
editLink.className = "btn-edit";
editLink.href = `/review/update?id=${encodeURIComponent(review.reviewId)}`;

// Create delete link
const deleteLink = document.createElement("a");
deleteLink.textContent = "Delete Review";
deleteLink.className = "btn-delete";
deleteLink.href = `/review/delete?id=${encodeURIComponent(review.reviewId)}`;

// Group review actions
const actions = document.createElement("div");
actions.className = "review-actions";

actions.append(editLink, " | ", deleteLink);

// Display review card
card.append(product, rating, comment, actions);
container.appendChild(card);
    });
}