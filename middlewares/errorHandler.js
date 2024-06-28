exports.errorHandler = async (req, res, next) => {
  try {
    await next();
  } catch (error) {
    console.log(error);
    res.status(500).json("Internal server error");
  }
};
