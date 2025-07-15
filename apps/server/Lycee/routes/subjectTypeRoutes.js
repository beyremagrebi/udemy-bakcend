const rm = new (require("../../utils/RouteManager"))()
const controller = require("../controllers/subjectTypeController")

rm.get("/", controller.getAll)

module.exports = rm
