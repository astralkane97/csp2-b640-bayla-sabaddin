const express = require("express");
const productController = ("../controllers/product");

const router = express.Router();

//[SECTION] Route for creating a product
router.post("/", verify, verifyAdmin, productController.addProduct);

//[SECTION] Route for retrieving all products
router.get("/all", verify, verifyAdmin, productController.getAllProduct); 

//[SECTION] Route for retrieving all active product
router.get("/", productController.getAllActive);

const express = require('express');
const productController = require('../controllers/product');
const { verify, verifyAdmin } = require("../auth");

const router = express.Router();

router.get("/:productId", productController.getProduct);

router.patch("/:productId", verify, verifyAdmin, productController.updateProduct);

router.patch("/:productId/archive", verify, verifyAdmin, productController.archiveProduct);

router.patch("/:productId/activate", verify, verifyAdmin, productController.activateProduct);

module.exports = router;

