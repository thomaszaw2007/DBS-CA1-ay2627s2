const express = require("express");
const router = express.Router();

const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

// Create comment
router.post("/create", verifyToken, commentController.createComment);

// Retrieve comments for a review
router.get("/retrieve/:reviewId", verifyToken, commentController.getComments);

// Delete comment
router.delete("/delete/:id", verifyToken, commentController.deleteComment);

module.exports = router;