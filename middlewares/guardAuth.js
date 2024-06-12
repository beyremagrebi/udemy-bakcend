const jwt = require("jsonwebtoken");

// verify user
const verifyToken = async (req, res, next) => {
  if (process.env.PROFILE === "DEV") return next();

  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.split(" ")[1]; // Bearer ${token}
    jwt.verify(token, process.env.JWT_ACCESS_KEY, (err, user) => {
      if (err) return res.status(403).json("Token is not valid!");
      req.user = user;
      next();
    });
  } else {
    return res.status(401).json("You are not authenticated!");
  }
};
module.exports = verifyToken;