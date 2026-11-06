const Cart = require("../models/Cart");
const { errorHandler } = require('../auth');
const Product = require("../models/Product");


// [Section] Add to Cart
module.exports.addToCart = (req, res) => {
	if (req.user.isAdmin === true) {
		return res.status(403).send({ message: 'Action Forbidden. Admins cannot add items to a cart'});
	}

	const userId = req.user.id;
	const { productId, quantity } = req.body;

	if(!productId || !quantity) {
		return res.status(400).send({ message: "Product ID and quantity are required"});
	}

	return Product.findById(productId)
	.then(product => {
		if(!product || !product.isActive) {
			return res.status(404).send({ message: "Product not found or inactive"});
		}
		const subtotal = product.price * quantity;

		return Cart.findOne({ userId: userId})
		.then(cart => {
			if(!cart) {
				let newCart = new Cart({
					userId: userId,
					cartItems: [{ productId, quantity, subtotal }],
					totalPrice: subtotal
				});

				return newCart.save()
				.then(savedCart => res.status(201).send({
					message: 'Item added to cart successfully',
					cart: savedCart
				}))
				.catch(error => res.status(500).send({ message: 'Failed to save the cart', error: error.message }));
			}

			const itemIndex = cart.cartItems.findIndex(item => item.productId.toString() === productId);

			if (itemIndex > -1) {
				cart.cartItems[itemIndex].quantity += Number(quantity);
				cart.cartItems[itemIndex].subtotal = cart.cartItems[itemIndex].quantity * product.price
			} else {
				cart.cartItems.psush({ productId, quantity, subtotal });
			}

			cart.totalPrice = cart.cartItems.reduce((sum, item) => sum + item.subtotal, 0);

			return cart.save()
			.then(updatedCart => res.status(200).send({
				message: "Cart updated successfully",
				cart: updatedCart
			}))
		
            .catch(error => res.status(500).send({ message: 'Failed to update the cart', error: error.message 
            }));
        })
        .catch(error => res.status(500).send({ message: 'Error while finding the cart', error: error.message 
        }));
    })
    .catch(error => res.status(500).send({ message: 'Error finding product details', error: error.message 
    }));
};

//[SECTION] Retrieve Cart Workflow
module.exports.getCart = (req, res) => {
	if(req.user.isAdmin) {
		return res.status(403).send({ message: 'Action Forbidden. Admins cannot view a shopping cart' })
	}

	const userId = req.user.id;

	return Cart.findOne({ userId: userId })
	.then(cart =>{
		if(!cart) {
			return res.status(404).send({message: 'No cart found for this user'});
		}

		return res.status(200).send({ cart: cart });
	})
	.catch(error => res.status(500).send({
		message: 'Error while finding the cart',
		error: error.message
	}));
};