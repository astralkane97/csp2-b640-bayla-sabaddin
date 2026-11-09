const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart');
const { verify } = require('../auth');

router.post('/add-to-cart', verify, cartController.addToCart);

router.get('/get-cart', verify, cartController.getCart);

router.patch('/update-cart-quantity', verify, cartController.updateCartQuantity);

router.patch("/cart/:productId/remove-from-cart", verify, cartController.removeFromCart);

router.put("/cart/clear-cart", verify, cartController.cleanCart);

module.exports = router;