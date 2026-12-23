const { z } = require("zod");
const AppError = require("../utils/appError");

const variantSchema = z.object({
  size: z.string().trim().min(1, "Variant size is required"),
  color: z.string().trim().min(1, "Variant color is required"),
  stock: z.coerce
    .number()
    .int()
    .min(0, "Stock must be 0 or greater")
    .default(0),
  price: z.coerce
    .number()
    .min(0, "Variant price must be 0 or greater")
    .optional(),
});

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(160),
  description: z.string().trim().min(1, "Description is required"),
  shortDescription: z.string().trim().max(300).optional(),
  brand: z.string().trim().optional(),
  category: z.string().trim().optional(),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  discountPrice: z.coerce.number().min(0).optional(),
  currency: z.string().trim().toUpperCase().length(3).optional(),
  variants: z.array(variantSchema).optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
});

const updateProductSchema = createProductSchema.partial();

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    const err = new AppError("Validation failed", 400);
    err.details = details;
    return next(err);
  }
  req.body = result.data;
  return next();
};

module.exports = {
  validate,
  createProductSchema,
  updateProductSchema,
};
