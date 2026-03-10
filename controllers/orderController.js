const orderService = require("../services/orderService");

const placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress } = req.body;
    const order = await orderService.placeOrder(req.user._id, shippingAddress);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    // admin can view any user's orders, regular users only their own
    const userId = req.user.role === "admin" && req.params.userId
      ? req.params.userId
      : req.user._id;

    const orders = await orderService.getUserOrders(userId);

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(
      req.params.id,
      req.user._id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// admin-only: update order status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await orderService.updateOrderStatus(req.params.id, status);

    res.status(200).json({
      success: true,
      message: "Order status updated",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { placeOrder, getUserOrders, getOrderById, updateOrderStatus };
