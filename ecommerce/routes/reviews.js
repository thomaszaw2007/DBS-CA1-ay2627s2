const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

// Create review
router.post("/create", verifyToken, reviewController.createReview);

// Retrieve member reviews
router.get("/retrieve/all", verifyToken, reviewController.getReviews);

// Update review
router.put("/update/:id", verifyToken, reviewController.updateReview);

// Delete review
router.delete("/delete/:id", verifyToken, reviewController.deleteReview);

module.exports = router;