document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    const navUsername = document.getElementById("navUsername");

    if (navUsername) {
        navUsername.textContent = username;
    }

    loadReviewForDeletion();
});

// Update an existing review
async function updateReview(reviewId, rating, reviewText) {
    const token = localStorage.getItem("token");

    reviewId = Number(reviewId);
    rating = Number(rating);

    // Validate review ID
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
        alert("Invalid review ID.");
        return;
    }

    // Validate rating
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        alert("Rating must be between 1 and 5.");
        return;
    }

    // Validate review text
    if (typeof reviewText !== "string" || !reviewText.trim()) {
        alert("Review text cannot be empty.");
        return;
    }

    try {
        const response = await fetch(`/api/review/update/${reviewId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                rating,
                reviewText: reviewText.trim()
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert("Review updated successfully!");
            window.location.href = "/review/retrieve/all";
        } else {
            alert(data.message || "Failed to update review.");
        }
    } catch (err) {
        console.error(err);
        alert("Unable to update review. Please try again.");
    }
}

// Load existing review details
async function loadReview() {
    const token = localStorage.getItem("token");

    const params = new URLSearchParams(window.location.search);
    const reviewId = Number(params.get("id"));

    if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
        alert("Invalid review ID.");
        return;
    }

    try {
        const response = await fetch("/api/review/retrieve/all", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || "Failed to load review.");
            return;
        }

        const review = data.reviews.find(
            item => Number(item.reviewId) === reviewId
        );

        if (!review) {
            alert("Review not found.");
            return;
        }

        document.getElementById("productName").textContent =
            review.productName;

        document.getElementById("rating").value =
            review.rating;

        document.getElementById("reviewText").value =
            review.reviewText;

        const button = document.getElementById("saveButton");
        button.disabled = false;

        document.getElementById("updateForm")
            .addEventListener("submit", async (event) => {
                event.preventDefault();

                const rating =
                    document.getElementById("rating").value;

                const reviewText =
                    document.getElementById("reviewText").value;

                button.disabled = true;

                try {
                    await updateReview(reviewId, rating, reviewText);
                } finally {
                    button.disabled = false;
                }
            });

    } catch (err) {
        console.error(err);
        alert("Unable to load review.");
    }
}