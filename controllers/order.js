const Order = require("../models/Order");
const Cart = require("../models/Cart");
const auth = require("../auth");

// [SECTION] Checkout (Create Order)
module.exports.checkout = (req, res) => {
    if (req.user.isAdmin === true) {
        return res.status(403).send({ message: 'Action Forbidden. Admins cannot checkout' });
    }

    const userId = req.user.id;
    const { shipping, payment, deliveryMethod } = req.body || {};

    if (shipping) {
        const required = ['firstName', 'lastName', 'street', 'city', 'region', 'postalCode', 'country'];
        for (const field of required) {
            if (!shipping[field]) {
                return res.status(400).send({ message: `Shipping ${field} is required` });
            }
        }
    }

    return Cart.findOne({ userId: userId })
    .then(cart => {
        if (!cart) {
            return res.status(404).send({ message: 'No cart found for this user' });
        }

        if (cart.cartItems.length === 0) {
            return res.status(400).send({ message: 'Cart is empty. Cannot checkout.' });
        }

        const shippingFee = deliveryMethod === 'express' ? 480 : 0;
        const grandTotal = Number(cart.totalPrice) + shippingFee;

        let newOrder = new Order({
            userId: userId,
            productsOrdered: cart.cartItems,
            totalPrice: grandTotal,
            shipping: shipping || null,
            payment: payment || null,
            deliveryMethod: deliveryMethod || 'standard'
        });

        return newOrder.save()
        .then(savedOrder => {
            return Cart.findByIdAndDelete(cart._id)
            .then(() => savedOrder.populate([
                { path: 'userId', select: 'firstName lastName email' },
                { path: 'productsOrdered.productId', select: 'name price image' }
            ]))
            .then(populatedOrder => {
                return res.status(201).send({
                    message: 'Order created successfully',
                    order: populatedOrder
                });
            });
        })
        .catch(error => auth.errorHandler(error, req, res));
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Retrieve All Orders (Admin Only)
module.exports.getAllOrders = (req, res) => {
    return Order.find({})
    .populate('userId', 'firstName lastName email')
    .populate('productsOrdered.productId', 'name price image')
    .sort({ orderedOn: -1 })
    .then(orders => {
        if (orders.length > 0) {
            return res.status(200).send(orders);
        }
        return res.status(404).send({ message: 'No orders found' });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Retrieve All User's Orders
module.exports.getMyOrders = (req, res) => {
    if (req.user.isAdmin === true) {
        return res.status(403).send({ message: "Action Forbidden, Admins cannot view personal order history" });
    }

    const userId = req.user.id;

    return Order.find({ userId: userId })
    .populate('productsOrdered.productId', 'name price image')
    .sort({ orderedOn: -1 })
    .then(orders => {
        return res.status(200).send({ orders: orders });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Update Order Status (Admin)
module.exports.updateOrderStatus = (req, res) => {
    const { status } = req.body;
    const allowed = ['Pending', 'Accepted', 'Shipped', 'Delivered', 'Cancelled'];

    if (!status || !allowed.includes(status)) {
        return res.status(400).send({
            message: `Status must be one of: ${allowed.join(', ')}`
        });
    }

    return Order.findByIdAndUpdate(
        req.params.orderId,
        { status },
        { new: true }
    )
    .populate('userId', 'firstName lastName email')
    .populate('productsOrdered.productId', 'name price image')
    .then(order => {
        if (!order) {
            return res.status(404).send({ message: 'Order not found' });
        }
        return res.status(200).send({
            message: 'Order status updated successfully',
            order
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Update Admin Notes on an Order
module.exports.updateOrderNotes = (req, res) => {
    const { adminNotes } = req.body;

    return Order.findByIdAndUpdate(
        req.params.orderId,
        { adminNotes: adminNotes || '' },
        { new: true }
    )
    .populate('userId', 'firstName lastName email')
    .populate('productsOrdered.productId', 'name price image')
    .then(order => {
        if (!order) {
            return res.status(404).send({ message: 'Order not found' });
        }
        return res.status(200).send({
            message: 'Notes updated successfully',
            order
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

// [SECTION] Delete an Order (Admin only)
module.exports.deleteOrder = (req, res) => {
    return Order.findByIdAndDelete(req.params.orderId)
    .then(order => {
        if (!order) {
            return res.status(404).send({ message: 'Order not found' });
        }
        return res.status(200).send({
            message: 'Order deleted successfully'
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};