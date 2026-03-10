const productService = require("../services/productService");

const createProduct = async (req, res, next) => {
  try {
    const productData = { ...req.body };

    // if an image was uploaded via multer, use its path
    if (req.file) {
      productData.image = `/uploads/${req.file.filename}`;
    }

    const product = await productService.createProduct(productData, req.user._id);

    res.status(201).json({
      success: true,
      message: "Product created",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  try {
    const { page, limit, category, search } = req.query;
    const result = await productService.getAllProducts({ page, limit, category, search });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const updateData = { ...req.body };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const product = await productService.updateProduct(req.params.id, updateData);

    res.status(200).json({
      success: true,
      message: "Product updated",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
};
