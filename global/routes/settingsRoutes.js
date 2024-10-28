const rm = new (require("../../utils/RouteManager"))(false)
const controller = require("../controllers/settingsController")

rm.get("/app-settings", controller.getAppSettings)
rm.post("/app-settings", controller.updateAppSettings)
rm.get("/api/logs", controller.getLogs)

module.exports = rm
