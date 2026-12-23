# Product CRUD REST API

Production-oriented Node.js, Express, and MongoDB/Mongoose REST API for product catalog management, multi-variant inventory tracking, full-text search, filtering, sorting, pagination, and soft deletes.

## Features

- **CRUD Operations:** Create (`POST`), list (`GET`), fetch by ID (`GET`), update (`PUT`), and soft delete (`DELETE`).
- **Multi-Variant Inventory:** Per-variant `size`, `color`, `stock`, and optional `price`, plus a virtual `totalStock` field.
- **Search & Filtering:** MongoDB text index (`q`) combined with `category`, `brand`, `status`, `price` operators (`gte`/`lte`), `minPrice`, `maxPrice`, and `inStock`.
- **Sorting, Field Selection & Pagination:** `sort`, `fields`, `page`, and `limit` query parameters.
- **Validation & Security:** Zod request validation, Mongoose schema rules, `helmet`, `cors`, `express-rate-limit`, `hpp`, and Express 5-safe body/param sanitization.

## Folder Structure

```text
class-test-product-crud-rest-api/
├── postman/
│   └── product-crud-api.postman_collection.json
├── src/
│   ├── config/db.js
│   ├── controllers/productController.js
│   ├── middlewares/
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/productModel.js
│   ├── routes/productRoutes.js
│   ├── utils/
│   │   ├── apiFeatures.js
│   │   ├── appError.js
│   │   └── catchAsync.js
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```
