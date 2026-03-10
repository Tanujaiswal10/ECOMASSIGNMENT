const Product = require("../models/Product");

const createProduct = async (productData, userId) => {
  const product = await Product.create({ ...productData, createdBy: userId });
  return product;
};

const getAllProducts = async ({ page = 1, limit = 10, category, search }) => {
  const query = {};

  if (category) {
    query.category = { $regex: category, $options: "i" };
  }

  if (search) {
    query.$text = { $search: search };
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("createdBy", "username email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  return {
    products,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      totalProducts: total,
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
};

const getProductById = async (id) => {
  const product = await Product.findById(id).populate("createdBy", "username email");
  if (!product) throw new Error("Product not found");
  return product;
};

const updateProduct = async (id, updateData) => {
  const product = await Product.findByIdAndUpdate(id, updateData, {
    new: true,       
    runValidators: true,
  });
  if (!product) throw new Error("Product not found");
  return product;
};

const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new Error("Product not found");
  return product;
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
