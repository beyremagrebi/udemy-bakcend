const jwt = require("jsonwebtoken")

exports.verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization
  console.log(req.headers)
  if (authHeader) {
    const token = authHeader.split(" ")[1] // Bearer ${token}
    jwt.verify(token, process.env.JWT_ACCESS_KEY, (err, user) => {
      if (err) return res.status(498).json("Token is not valid!")
      req.user = user
      next()
    })
  } else {
    return res.status(401).json("You are not authenticated!")
  }
}
