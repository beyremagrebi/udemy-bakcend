const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

const controller = require("../../controllers/timetable/timetableController")

rm.get("/", controller.getAll)
rm.get("/get-by-class", controller.getByClass)
rm.post("/", controller.create)
rm.patch("/", controller.update)
rm.delete("/", controller.delete)
rm.delete("/all", controller.deleteAll)
rm.post("/affect-sessions-automatically", controller.affectSessionsAutomatically)
rm.put("/updateValidate/:id",controller.updateValidate)
rm.delete("/delete-MainPlannig/:mainPlannigId",controller.deleteMainPlannig)
rm.put("/update-Timetable-Dates/:mainPlanningId",controller.updateTimetableDatesByMainPlanning)
module.exports = rm
