const commentModel = require("../models/commentModel");

// Validate ID
const isValidId = (id) => {
    return Number.isInteger(id) && id > 0 && id <= 2147483647;
};

// Handle database errors
const handleError = (err, res) => {
    if (err.code === "P0001") {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: "Server error."
    });
};

// Create comment
const createComment = async (req, res) => {
    try {
        const memberId = req.user.id;
        const { reviewId, commentText } = req.body;

        if (!isValidId(reviewId) ||
            typeof commentText !== "string" ||
            !commentText.trim()) {

            return res.status(400).json({
                success: false,
                message: "Invalid review ID or comment text."
            });
        }

        const comment = await commentModel.createComment(
            memberId,
            reviewId,
            commentText.trim()
        );

        res.status(201).json({
            success: true,
            message: "Comment created successfully.",
            comment
        });

    } catch (err) {
        handleError(err, res);
    }
};

// Retrieve comments
const getComments = async (req, res) => {
    try {
        const reviewId = Number(req.params.reviewId);

        if (!isValidId(reviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID."
            });
        }

        const comments = await commentModel.getComments(reviewId);

        res.json({
            success: true,
            comments
        });

    } catch (err) {
        handleError(err, res);
    }
};

// Delete comment
const deleteComment = async (req, res) => {
    try {
        const memberId = req.user.id;
        const commentId = Number(req.params.id);

        if (!isValidId(commentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID."
            });
        }

        await commentModel.deleteComment(memberId, commentId);

        res.json({
            success: true,
            message: "Comment deleted successfully."
        });

    } catch (err) {
        handleError(err, res);
    }
};

module.exports = {
    createComment,
    getComments,
    deleteComment
};