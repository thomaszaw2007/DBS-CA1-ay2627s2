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
});

// Delete an existing review after confirmation
async function deleteReview(reviewId) {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    reviewId = Number(reviewId);

    if (!Number.isSafeInteger(reviewId) || reviewId <= 0) {
        alert("Invalid review ID.");
        return;
    }

    if (!window.confirm("Are you sure you want to delete this review?")) {
        return;
    }

    try {
        const response = await fetch(`/api/review/delete/${reviewId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            alert("Review deleted successfully!");
            window.location.href = "/review/retrieve/all";
        } else {
            alert(data.message || "Failed to delete review.");
        }
    } catch (err) {
        console.error(err);
        alert("Unable to delete review. Please try again.");
    }
}
