const Product = require("../models/Product");
const auth = require("../auth");

module.exports.getProduct = (req, res) => {
    return Product.findById(req.params.productId)
    .then(product => {
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        return res.status(200).send(product);
    })
    .catch(error => auth.errorHandler(error, req, res));
};

module.exports.updateProduct = (req, res) => {
    const updatedProduct = {
        name: req.body.name,
        description: req.body.description,
        price: req.body.price
    };

    return Product.findByIdAndUpdate(
        req.params.productId,
        updatedProduct,
        { new: true }
    )
    .then(product => {
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        return res.status(200).send({
            success: true,
            message: 'Product updated successfully',
            product: product
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

module.exports.archiveProduct = (req, res) => {
    return Product.findByIdAndUpdate(
        req.params.productId,
        { isActive: false },
        { new: true }
    )
    .then(product => {
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        return res.status(200).send({
            success: true,
            message: 'Product archived successfully',
            product: product
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};

module.exports.activateProduct = (req, res) => {
    return Product.findByIdAndUpdate(
        req.params.productId,
        { isActive: true },
        { new: true }
    )
    .then(product => {
        if (!product) {
            return res.status(404).send({ message: 'Product not found' });
        }
        return res.status(200).send({
            success: true,
            message: 'Product activated successfully',
            product: product
        });
    })
    .catch(error => auth.errorHandler(error, req, res));
};