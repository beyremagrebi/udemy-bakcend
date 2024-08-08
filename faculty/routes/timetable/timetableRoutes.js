const RouteManager = require("../../../utils/routeManager")
const rm = new RouteManager()

const controller = require("../../controllers/timetable/timetableController")

rm.get("/", controller.getAll)
rm.get("/get-by-class", controller.getByClass)
rm.post("/", controller.create)
rm.patch("/", controller.update)
rm.delete("/", controller.delete)
rm.delete("/all", controller.deleteAll)
rm.post("/affect-sessions-automatically", controller.affectSessionsAutomatically)

module.exports = rm
