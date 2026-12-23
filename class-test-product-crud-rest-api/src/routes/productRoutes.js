const express = require("express");
const productController = require("../controllers/productController");
const {
  validate,
  createProductSchema,
  updateProductSchema,
} = require("../middlewares/validateMiddleware");

const router = express.Router();

router
  .route("/")
  .get(productController.getAllProducts)
  .post(validate(createProductSchema), productController.createProduct);

router
  .route("/:id")
  .get(productController.getProductById)
  .put(validate(updateProductSchema), productController.updateProduct)
  .delete(productController.softDeleteProduct);

module.exports = router;
