const express = require("express");
const router = express.Router();

const { createProduct,getAllProducts,getProduct,updateProduct,deleteProduct} = require("../controllers/productController");

const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { productRules, validate } = require("../middlewares/validate");
const upload = require("../middlewares/upload");

// public routes
router.get("/", getAllProducts);
router.get("/:id", getProduct);

// admin-only routes
router.post("/create", protect, restrictTo("admin"), upload.single("image"), productRules, validate, createProduct);
router.put( "/:id", protect, restrictTo("admin"), upload.single("image"), updateProduct);
router.delete("/:id", protect, restrictTo("admin"), deleteProduct);

module.exports = router;
