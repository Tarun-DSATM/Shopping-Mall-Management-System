/**
 * Node.js/Express Alternative Backend for Payment Processing
 * This is an OPTIONAL alternative to the Spring Boot backend
 * Install: npm install express razorpay axios body-parser cors
 */

const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Razorpay Instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXX',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'xxxxxxxxxxxxxxxxxxxx',
});

// In-memory store (use MongoDB/PostgreSQL in production)
const payments = [];

/**
 * Create Payment Order
 * POST /api/payment/create-order
 */
app.post('/api/payment/create-order', async (req, res) => {
  try {
    const { amount, currency, receipt, customerEmail, customerPhone } = req.body;

    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: currency || 'INR',
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      keyId: process.env.RAZORPAY_KEY_ID,
      message: 'Order created successfully',
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      message: `Failed to create order: ${error.message}`,
    });
  }
});

/**
 * Verify Payment
 * POST /api/payment/verify-payment
 */
app.post('/api/payment/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderDetails } = req.body;

    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
        status: 'FAILED',
      });
    }

    // Save payment to database
    const payment = {
      id: payments.length + 1,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      userId: orderDetails.userId,
      amount: orderDetails.totalAmount,
      currency: 'INR',
      status: 'SUCCESS',
      customerName: orderDetails.customer.fullName,
      customerEmail: orderDetails.customer.email,
      customerPhone: orderDetails.customer.phone,
      customerAddress: orderDetails.customer.address,
      customerCity: orderDetails.customer.city,
      customerState: orderDetails.customer.state,
      customerPostalCode: orderDetails.customer.postalCode,
      orderItems: JSON.stringify(orderDetails.items),
      createdAt: new Date(),
    };

    payments.push(payment);

    res.json({
      success: true,
      message: 'Payment verified successfully',
      orderId: payment.id,
      paymentId: razorpay_payment_id,
      status: 'SUCCESS',
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: `Payment verification failed: ${error.message}`,
      status: 'FAILED',
    });
  }
});

/**
 * Get Payment by Order ID
 * GET /api/payment/order/:orderId
 */
app.get('/api/payment/order/:orderId', (req, res) => {
  try {
    const payment = payments.find((p) => p.orderId === req.params.orderId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }

    res.json({
      success: true,
      message: 'Payment fetched successfully',
      data: payment,
    });
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({
      success: false,
      message: `Failed to fetch payment: ${error.message}`,
    });
  }
});

/**
 * Get User Payments
 * GET /api/payment/user/:userId
 */
app.get('/api/payment/user/:userId', (req, res) => {
  try {
    const userPayments = payments.filter((p) => p.userId === parseInt(req.params.userId));

    res.json({
      success: true,
      message: 'Payments fetched successfully',
      data: userPayments,
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      success: false,
      message: `Failed to fetch payments: ${error.message}`,
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Payment service is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Payment service running on http://localhost:${PORT}`);
  console.log(`Razorpay Key ID: ${process.env.RAZORPAY_KEY_ID}`);
});

module.exports = app;
