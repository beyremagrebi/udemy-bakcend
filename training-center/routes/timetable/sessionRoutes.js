const rm = new (require("../../../utils/RouteManager"))()
const controller = require("../../controllers/timetable/sessionController")

rm.get("/", controller.getAll)
rm.get("/get-by-timetable", controller.getByTimetable)
rm.get("/get-by-instructor", controller.getByInstructor)
rm.post("/", controller.createOrUpdate)
rm.patch("/", controller.createOrUpdate)
rm.delete("/", controller.delete)
rm.delete("/all", controller.deleteAll)

module.exports = rm
