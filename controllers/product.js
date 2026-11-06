const Product = require("../models/Product");
const { errorHandler } = require('../auth');

module.exports.addProduct = (req, res) => {

    
    let newProduct = new Product({
        name : req.body.name,
        description : req.body.description,
        price : req.body.price
    });

    Product.findOne({name: req.body.name})
    .then(existingProduct => {

        if(existingProduct) {
            return res.status(409).send({ message: "Product already exists"});
        } else {

            return newProduct.save()
            .then(result => {
                res.status(201).send({
                    success: true,
                    message: "Product added successfully",
                    result: result
                })
            })
            .catch(error => {
                errorHandler(error, req, res)
            })
        }
    })
    .catch(error => {
                errorHandler(error, req, res)
            });
}; 

//[SECTION] Retrieve all Products

module.exports.getAllProducts = (req, res) => {

    return Product.find({})
    .then(result => {

        if(result.length > 0) {

            res.status(200).send(result)

        } else {

            return res.status(404).send({ message: 'No products found'});
        }

    })
    .catch(error => errorHandler(error, req, res));

};


//[SECTION] Retrieve all active Products

module.exports.getAllActive = (req, res) => {

    Product.find({ isActive: true })
    
    .then(result => {

        if (result.length > 0) {

            res.status(200).send(result)

        } else {

            return res.status(404).send({ message: 'No products found' });

        }
    })
  
    .catch(error => errorHandler(error, req, res));

};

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