const express = require("express");
const router = express.Router();

const { placeOrder, getUserOrders, getOrderById, updateOrderStatus} = require("../controllers/orderController");

const { protect, restrictTo } = require("../middlewares/authMiddleware");

router.use(protect);

router.post("/create", placeOrder);
router.get("/", getUserOrders);
router.get("/:id", getOrderById);

// admin only
router.get("/user/:userId", restrictTo("admin"), getUserOrders);
router.patch("/:id/status", restrictTo("admin"), updateOrderStatus);

module.exports = router;
