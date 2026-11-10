// [SECTION] Retrieve all user's orders

module.exports.getMyOrders = (req, res) => {
	if(req.user.isAdmin === true) {
		return res.status(403).send({ message: "Action Forbidden, Admins cannot view personal order history"});
	}

	const userId = req.user.id;

	return Order.find({ userId: userId })
	.then(orders => {
		if(!orders || orders.length === 0) {
			return res.status(404).send({ message: 'No orders found for this user'})
		}

		return res.status(200).send({ orders: orders });
	})
	.catch(error => {
		return res. status(500).send({
			message: 'Error while retrieving orders',
			error: error.message
		});
	});
};