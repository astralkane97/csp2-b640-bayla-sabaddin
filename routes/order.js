router.get("/orders/my-orders", verify, orderController.getMyOrders);
const express = require('express');
const orderController = require('../controllers/order');
const { verify, verifyAdmin } = require('../auth');

const router = express.Router();

// Checkout (Non-admin user)
router.post('/checkout', verify, orderController.checkout);

// Retrieve all orders (Admin only)
router.get('/all-orders', verify, verifyAdmin, orderController.getAllOrders);

module.exports = router;
