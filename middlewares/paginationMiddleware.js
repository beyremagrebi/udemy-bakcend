// middlewares/paginationMiddleware.js
module.exports = (req, res, next) => {
    const { page = 1, limit = 7 } = req.query;
    req.pagination = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    };
    next();
  };
  