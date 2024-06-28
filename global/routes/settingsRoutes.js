const rm = new (require("../../utils/RouteManager"))()
const controller = require("../controllers/settingsController")

rm.get("", controller.getAppSettings)

module.exports = rm
