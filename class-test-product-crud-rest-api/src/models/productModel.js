const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      trim: true,
      required: [true, "Variant size is required"],
    },
    color: {
      type: String,
      trim: true,
      required: [true, "Variant color is required"],
    },
    stock: {
      type: Number,
      required: [true, "Variant stock is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    price: {
      type: Number,
      min: [0, "Variant price cannot be negative"],
    },
  },
  { _id: true },
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [160, "Product name must be 160 characters or fewer"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [300, "Short description must be 300 characters or fewer"],
    },
    brand: {
      type: String,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
      index: true,
    },
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
      validate: {
        validator(val) {
          if (val === undefined || val === null) return true;
          return val <= this.price;
        },
        message: "Discount price cannot exceed regular price",
      },
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: "USD",
      minlength: 3,
      maxlength: 3,
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: ["draft", "active", "archived"],
        message: "Status must be draft, active, or archived",
      },
      default: "active",
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// MongoDB text index for full-text search
productSchema.index(
  {
    name: "text",
    description: "text",
    shortDescription: "text",
    brand: "text",
    category: "text",
    tags: "text",
  },
  {
    weights: {
      name: 10,
      brand: 5,
      category: 5,
      tags: 4,
      shortDescription: 2,
      description: 1,
    },
    name: "product_text_index",
  },
);

// Total inventory across variants
productSchema.virtual("totalStock").get(function () {
  if (!Array.isArray(this.variants) || this.variants.length === 0) return 0;
  return this.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
});

// Exclude soft-deleted products by default unless explicitly opted out
productSchema.pre(/^find/, function () {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: { $ne: true } });
  }
});

module.exports = mongoose.model("Product", productSchema);
