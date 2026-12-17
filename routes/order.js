const express = require('express');
const orderController = require('../controllers/order');
const { verify, verifyAdmin } = require('../auth');

const router = express.Router();

router.post('/checkout', verify, orderController.checkout);
router.get('/all-orders', verify, verifyAdmin, orderController.getAllOrders);
router.get('/my-orders', verify, orderController.getMyOrders);

// Admin actions on a specific order
router.patch('/:orderId/status', verify, verifyAdmin, orderController.updateOrderStatus);
router.patch('/:orderId/notes', verify, verifyAdmin, orderController.updateOrderNotes);
router.delete('/:orderId', verify, verifyAdmin, orderController.deleteOrder);

module.exports = router;