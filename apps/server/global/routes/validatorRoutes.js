const rm = new (require("../../utils/RouteManager.js"))()

const { inputValidation } = require("../controllers/cacheController.js")

rm.post("/validation", inputValidation)

module.exports = rm