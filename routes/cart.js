const express = require('express');
const router = express.Router();
const cartController = require('../controllers/Cart');
const { verify } = require('../auth');


router.post('/add-to-cart', verify, cartController.addToCart);

router.get('/get-cart', verify, cartController.getCart);

module.exports = router;