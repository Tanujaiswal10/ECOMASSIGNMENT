const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const placeOrder = async (userId, shippingAddress) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty");
  }

  let totalAmount = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const product = item.product;

    if (!product) throw new Error("One or more products in your cart no longer exist");
    if (product.stock < item.quantity) {
      throw new Error(`Not enough stock for "${product.name}". Only ${product.stock} left.`);
    }

    orderItems.push({
      product: product._id,
      quantity: item.quantity,
      priceAtPurchase: product.price,
    });

    totalAmount += product.price * item.quantity;
  }

  const order = await Order.create({
    user: userId,
    items: orderItems,
    totalAmount,
    shippingAddress,
  });

  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  cart.items = [];
  await cart.save();

  return await order.populate("items.product", "name price image");
};

const getUserOrders = async (userId) => {
  const orders = await Order.find({ user: userId })
    .populate("items.product", "name price image category")
    .sort({ createdAt: -1 });

  return orders;
};

const getOrderById = async (orderId, userId, role) => {
  const order = await Order.findById(orderId).populate(
    "items.product",
    "name price image"
  );

  if (!order) throw new Error("Order not found");

  if (role !== "admin" && order.user.toString() !== userId.toString()) {
    throw new Error("Not authorized to view this order");
  }

  return order;
};

const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    { status },
    { new: true, runValidators: true }
  );
  if (!order) throw new Error("Order not found");
  return order;
};

module.exports = { placeOrder, getUserOrders, getOrderById, updateOrderStatus };
