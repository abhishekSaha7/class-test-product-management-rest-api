const mongoose = require("mongoose");
const Product = require("../models/productModel");
const APIFeatures = require("../utils/apiFeatures");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");

const ensureValidId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid product ID format", 400);
  }
};

exports.createProduct = catchAsync(async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    status: "success",
    data: { product },
  });
});

exports.getAllProducts = catchAsync(async (req, res) => {
  const baseFilter = Product.find();
  const countFeatures = new APIFeatures(Product.find(), req.query)
    .search()
    .filter();
  const totalFiltered = await countFeatures.query.countDocuments();

  const features = new APIFeatures(baseFilter, req.query)
    .search()
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const products = await features.query;
  const { page, limit } = features.pagination;

  res.status(200).json({
    status: "success",
    results: products.length,
    meta: {
      total: totalFiltered,
      page,
      limit,
      totalPages: Math.ceil(totalFiltered / limit) || 1,
    },
    data: { products },
  });
});

exports.getProductById = catchAsync(async (req, res) => {
  ensureValidId(req.params.id);

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  res.status(200).json({
    status: "success",
    data: { product },
  });
});

exports.updateProduct = catchAsync(async (req, res) => {
  ensureValidId(req.params.id);

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  res.status(200).json({
    status: "success",
    data: { product },
  });
});

exports.softDeleteProduct = catchAsync(async (req, res) => {
  ensureValidId(req.params.id);

  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), status: "archived" },
    { new: true },
  );

  if (!product) {
    throw new AppError("Product not found or already deleted", 404);
  }

  res.status(200).json({
    status: "success",
    message: "Product soft-deleted successfully",
    data: { product },
  });
});
