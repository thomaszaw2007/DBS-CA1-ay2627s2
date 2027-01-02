const reviewModel = require("../models/reviewModel");

// Validate positive integer IDs
const isValidId = (id) => {
    return Number.isInteger(id)
        && id > 0
        && id <= 2147483647;
};

// Validate review input
const isValidReview = (rating, reviewText) => {
    return (rating === null || Number.isInteger(rating))
        && (reviewText === null || typeof reviewText === "string");
};

// Handle database errors
const handleError = (err, res) => {
    if (err.code === "P0001") {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    if (err.code === "23505") {
        return res.status(409).json({
            success: false,
            message: "You have already reviewed this product."
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: "Server error."
    });
};

// Create review
const createReview = async (req, res) => {
    try {
        const memberId = req.user.id;
        const { productId, rating, reviewText } = req.body;

        if (!isValidId(productId) ||
            !isValidReview(rating, reviewText)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID, rating or review text."
            });
        }

        const review = await reviewModel.createReview(
            memberId, productId, rating, reviewText
        );

        res.status(201).json({
            success: true,
            message: "Review created successfully.",
            review
        });
    } catch (err) {
        handleError(err, res);
    }
};

// Retrieve member reviews
const getReviews = async (req, res) => {
    try {
        const reviews = await reviewModel.getReviews(req.user.id);

        res.json({
            success: true,
            reviews
        });
    } catch (err) {
        handleError(err, res);
    }
};

// Update review
const updateReview = async (req, res) => {
    try {
        const memberId = req.user.id;
        const reviewId = Number(req.params.id);
        const { rating, reviewText } = req.body;

        if (!isValidId(reviewId) ||
            !isValidReview(rating, reviewText)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID, rating or review text."
            });
        }

        const review = await reviewModel.updateReview(
            memberId, reviewId, rating, reviewText
        );

        res.json({
            success: true,
            message: "Review updated successfully.",
            review
        });
    } catch (err) {
        handleError(err, res);
    }
};

// Delete review
const deleteReview = async (req, res) => {
    try {
        const memberId = req.user.id;
        const reviewId = Number(req.params.id);

        if (!isValidId(reviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID."
            });
        }

        await reviewModel.deleteReview(memberId, reviewId);

        res.json({
            success: true,
            message: "Review deleted successfully."
        });
    } catch (err) {
        handleError(err, res);
    }
};

module.exports = {
    createReview,
    getReviews,
    updateReview,
    deleteReview
};