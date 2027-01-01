const token = localStorage.getItem("token");
const memberId = Number(localStorage.getItem("memberId"));

const productId = Number(
    new URLSearchParams(window.location.search).get("id")
);

document.addEventListener("DOMContentLoaded", () => {
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    if (!Number.isInteger(productId) || productId <= 0) {
        showError("Invalid product ID.");
        return;
    }

    loadProduct();
});

// Send authenticated API requests
async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        }
    });

    if (response.status === 401 || response.status === 403) {
        window.location.href = "/auth/login";
        throw new Error("Please log in again.");
    }

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// Retrieve product details and reviews
async function loadProduct() {
    try {
        const data = await request(
            `/api/product/retrieve/${productId}`
        );

        const { product, reviews } = data;

        const reviewCount = Number(product.reviewCount);
        const reviewSummary = document.getElementById("reviewSummary");

        if (reviewCount > 0) {
            const averageRating = Number(product.averageRating).toFixed(1);

            reviewSummary.textContent =
                `Average Rating: ${averageRating}/5 (${reviewCount} ${reviewCount === 1 ? "review" : "reviews"})`;
        } else {
            reviewSummary.textContent = "No ratings yet.";
        }

        document.getElementById("productName").textContent =
            product.name;

        document.getElementById("productDescription").textContent =
            product.description || "No description available.";

        document.getElementById("productPrice").textContent =
            `S$${Number(product.unitPrice).toFixed(2)}`;

        const writeReview = document.getElementById("writeReview");

        writeReview.hidden = false;

        writeReview.onclick = () => {
            localStorage.setItem(
                "selectedProductId",
                product.id
            );

            localStorage.setItem(
                "selectedProductName",
                product.name
            );

            window.location.href = "/review/create";
        };

        const list = document.getElementById("reviewList");

        list.replaceChildren();

        if (!reviews.length) {
            list.textContent = "No reviews yet.";
            return;
        }

        reviews.forEach(review => {
            renderReview(review, list);
        });

    } catch (err) {
        showError(err.message);
    }
}

// Display an individual review
function renderReview(review, list) {
    const card = document.createElement("article");
    card.className = "review-card";

    const author = document.createElement("h3");
    author.textContent = review.memberUsername;

    const rating = document.createElement("p");
    rating.className = "review-rating";
    rating.textContent = `Rating: ${review.rating}/5`;

    const date = document.createElement("small");
    date.textContent = formatDate(review.updatedAt);

    const text = document.createElement("p");
    text.className = "review-text";
    text.textContent = review.reviewText;

    const comments = document.createElement("div");
    comments.className = "comments";

    card.append(author, rating, date, text, comments);
    list.appendChild(card);

    loadComments(review, comments);
}

// Retrieve comments belonging to a review
async function loadComments(review, container) {
    try {
        const data = await request(
            `/api/comment/retrieve/${review.id}`
        );

        container.replaceChildren();

        const heading = document.createElement("h4");
        heading.textContent = "Comments";

        container.appendChild(heading);

        const refresh = () => loadComments(review, container);

        // Review authors cannot create top-level comments
        if (Number(review.memberId) !== memberId) {
            container.appendChild(
                createCommentForm(review.id, null, refresh)
            );
        }

        if (!data.comments.length) {
            const empty = document.createElement("p");
            empty.textContent = "No comments yet.";

            container.appendChild(empty);
            return;
        }

        renderComments(data.comments, review, container, refresh);

    } catch (err) {
        container.textContent = err.message;
    }
}

// Organise comments into parent and child relationships
function renderComments(comments, review, container, refresh) {
    const commentNodes = new Map();

    comments.forEach(comment => {
        const item = document.createElement("div");
        item.className = "comment-item";

        const author = document.createElement("strong");

        author.textContent = comment.isDeleted
            ? "Deleted"
            : comment.username;

        const date = document.createElement("small");
        date.className = "comment-date";
        date.textContent = formatDate(comment.createdAt);

        const text = document.createElement("p");
        text.textContent = comment.commentText;

        const actions = document.createElement("div");
        actions.className = "comment-actions";

        const nested = document.createElement("div");
        nested.className = "nested-comments";

        item.append(author, date, text, actions, nested);

        // Display actions for active comments
        if (!comment.isDeleted) {

            const canReply =
                Number(review.memberId) !== memberId ||
                Number(comment.memberId) !== memberId;

            if (canReply) {
                const replyButton = document.createElement("button");
                replyButton.textContent = "Reply";

                let replyForm = null;

                replyButton.onclick = () => {
                    if (replyForm) {
                        replyForm.remove();
                        replyForm = null;
                        replyButton.textContent = "Reply";
                        return;
                    }

                    replyForm = createCommentForm(
                        review.id,
                        comment.commentId,
                        refresh
                    );

                    item.insertBefore(replyForm, nested);
                    replyButton.textContent = "Cancel Reply";
                };

                actions.appendChild(replyButton);
            }

            // Only show deletion for the comment owner
            if (Number(comment.memberId) === memberId) {
                const deleteButton = document.createElement("button");

                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-comment";

                deleteButton.onclick = async () => {
                    if (!confirm("Delete this comment?")) {
                        return;
                    }

                    deleteButton.disabled = true;

                    try {
                        await deleteComment(comment.commentId);
                        await refresh();

                    } catch (err) {
                        showError(err.message);

                    } finally {
                        deleteButton.disabled = false;
                    }
                };

                actions.appendChild(deleteButton);
            }
        }

        commentNodes.set(comment.commentId, {
            item,
            nested
        });
    });

    // Place each comment beneath its parent
    comments.forEach(comment => {
        const current = commentNodes.get(comment.commentId);

        const parent = commentNodes.get(
            comment.parentCommentId
        );

        if (parent) {
            parent.nested.appendChild(current.item);
        } else {
            container.appendChild(current.item);
        }
    });
}

// Create form for a comment or reply
function createCommentForm(reviewId, parentCommentId, refresh) {
    const form = document.createElement("form");

    const input = document.createElement("textarea");

    input.placeholder = parentCommentId
        ? "Write a reply..."
        : "Write a comment...";

    input.required = true;

    const button = document.createElement("button");

    button.type = "submit";

    button.textContent = parentCommentId
        ? "Post Reply"
        : "Post Comment";

    const error = document.createElement("p");
    error.className = "form-error";

    form.append(input, button, error);

    form.addEventListener("submit", async event => {
        event.preventDefault();

        button.disabled = true;
        error.textContent = "";

        try {
            await createComment(
                reviewId,
                input.value,
                parentCommentId
            );

            await refresh();

        } catch (err) {
            error.textContent = err.message;

        } finally {
            button.disabled = false;
        }
    });

    return form;
}

// Submit a comment or reply
async function createComment(
    reviewId,
    commentText,
    parentCommentId
) {
    return request("/api/comment/create", {
        method: "POST",
        body: JSON.stringify({
            reviewId,
            commentText,
            parentCommentId
        })
    });
}

// Delete an existing comment
async function deleteComment(commentId) {
    return request(`/api/comment/delete/${commentId}`, {
        method: "DELETE"
    });
}

// Format timestamps
function formatDate(value) {
    if (!value) return "";

    return new Date(value).toLocaleString("en-SG");
}

// Display error messages
function showError(message) {
    document.getElementById("message").textContent = message;
}