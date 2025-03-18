const rm = new (require("../../utils/RouteManager"))()

const { count } = require("../controllers/statisticsController")

//----------------POST /api/count

rm.get("/count", count)

module.exports = rm
