const express = require("express");
const productController = ("../controllers/product");

const router = express.Router();

//[SECTION] Route for creating a product
router.post("/", verify, verifyAdmin, productController.addProduct);

//[SECTION] Route for retrieving all products
router.get("/all", verify, verifyAdmin, productController.getAllProduct); 

//[SECTION] Route for retrieving all active product
router.get("/", productController.getAllActive);

