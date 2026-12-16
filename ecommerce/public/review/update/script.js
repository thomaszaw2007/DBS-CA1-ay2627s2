document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;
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