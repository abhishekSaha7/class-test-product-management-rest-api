class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  search() {
    if (this.queryString.q && this.queryString.q.trim() !== "") {
      const searchTerm = this.queryString.q.trim();
      this.query = this.query.find(
        { $text: { $search: searchTerm } },
        { score: { $meta: "textScore" } },
      );
    }
    return this;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = [
      "page",
      "sort",
      "limit",
      "fields",
      "q",
      "minPrice",
      "maxPrice",
      "inStock",
    ];
    excludedFields.forEach((el) => delete queryObj[el]);

    if (queryObj.category) {
      queryObj.category = queryObj.category.trim();
    }
    if (queryObj.brand) {
      queryObj.brand = queryObj.brand.trim();
    }
    if (queryObj.status) {
      queryObj.status = queryObj.status.trim();
    }

    // Price range filtering (supports ?minPrice=50&maxPrice=200 and price[gte]=...)
    const priceFilter = {};
    if (this.queryString.minPrice !== undefined) {
      priceFilter.$gte = Number(this.queryString.minPrice);
    }
    if (this.queryString.maxPrice !== undefined) {
      priceFilter.$lte = Number(this.queryString.maxPrice);
    }

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(
      /\b(gte|gt|lte|lt|in)\b/g,
      (match) => `$${match}`,
    );
    const parsedFilter = JSON.parse(queryStr);

    if (parsedFilter.price && typeof parsedFilter.price === "object") {
      parsedFilter.price = { ...parsedFilter.price, ...priceFilter };
    } else if (Object.keys(priceFilter).length > 0) {
      parsedFilter.price = priceFilter;
    }

    if (this.queryString.inStock === "true") {
      parsedFilter.$or = [
        { "variants.stock": { $gt: 0 } },
        { variants: { $size: 0 }, price: { $gt: 0 } },
      ];
    }

    this.query = this.query.find(parsedFilter);
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else if (this.queryString.q && this.queryString.q.trim() !== "") {
      this.query = this.query.sort({ score: { $meta: "textScore" } });
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }

  paginate() {
    const page = Math.max(parseInt(this.queryString.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(this.queryString.limit, 10) || 10, 1),
      100,
    );
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.pagination = { page, limit, skip };
    return this;
  }
}

module.exports = APIFeatures;
