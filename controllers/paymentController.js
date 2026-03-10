const stripe = require("../config/stripe");
const paymentService = require("../services/paymentService");

const initiateCheckout = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "Order ID is required" });
    }

    const session = await paymentService.createCheckoutSession(orderId, req.user._id);

    res.status(200).json({
      success: true,
      message: "Checkout session created",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// Stripe webhook — must use raw body (configured in server.js)
const handleWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await paymentService.handlePaymentSuccess(event.data.object);
        console.log("Payment confirmed for session:", event.data.object.id);
        break;

      case "payment_intent.payment_failed":
        console.log("Payment failed for intent:", event.data.object.id);
        // you could update order status to "payment_failed" here
        break;

      default:
        // ignore unhandled event types
        break;
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error.message);
    res.status(500).json({ error: "Webhook handler failed" });
  }
};

module.exports = { initiateCheckout, handleWebhook };
