const express = require("express");
const router = express.Router();

const { initiateCheckout } = require("../controllers/paymentController");
const { protect } = require("../middlewares/authMiddleware");

// webhook is registered directly in server.js (needs raw body)
router.post("/checkout", protect, initiateCheckout);

module.exports = router;
