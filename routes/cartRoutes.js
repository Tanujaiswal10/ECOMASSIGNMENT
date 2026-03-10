const express = require("express");
const router = express.Router();

const { getCart, addToCart, removeFromCart, clearCart } = require("../controllers/cartController");
const { protect } = require("../middlewares/authMiddleware");
const { cartRules, validate } = require("../middlewares/validate");

// all cart routes require authentication
router.use(protect);

router.get("/", getCart);
router.post("/add", cartRules, validate, addToCart);
router.delete("/clear", clearCart);
router.delete("/:productId", removeFromCart);

module.exports = router;
