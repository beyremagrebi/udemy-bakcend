exports.errorHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next))
    .catch((err) => {
      console.error(err)
      res.status(500).json({
        message: "Something went wrong !",
        error: err.message,
        stack: err.stack,
      })
    })
}
