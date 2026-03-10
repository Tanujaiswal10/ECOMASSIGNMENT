const stripe = require("../config/stripe");
const Order = require("../models/Order");

const createCheckoutSession = async (orderId, userId) => {
  const order = await Order.findById(orderId).populate("items.product", "name price image");

  if (!order) throw new Error("Order not found");

  if (order.user.toString() !== userId.toString()) {
    throw new Error("Not authorized to pay for this order");
  }

  if (order.paymentStatus === "paid") {
    throw new Error("This order has already been paid");
  }

  const lineItems = order.items.map((item) => ({
    price_data: {
      currency: "usd",
      product_data: {
        name: item.product.name,
        images: item.product.image ? [item.product.image] : [],
      },
      unit_amount: Math.round(item.priceAtPurchase * 100),
    },
    quantity: item.quantity,
  }));

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: lineItems,
    mode: "payment",
    success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/order-cancelled`,
    metadata: {
      orderId: orderId.toString(),
      userId: userId.toString(),
    },
  });

  order.stripeSessionId = session.id;
  await order.save();

  return { sessionId: session.id, url: session.url };
};

const handlePaymentSuccess = async (session) => {
  const { orderId } = session.metadata;

  const order = await Order.findById(orderId);
  if (!order) throw new Error(`Order ${orderId} not found during webhook handling`);

  order.paymentStatus = "paid";
  order.status = "processing";
  order.stripePaymentIntentId = session.payment_intent;
  await order.save();

  return order;
};

module.exports = { createCheckoutSession, handlePaymentSuccess };
