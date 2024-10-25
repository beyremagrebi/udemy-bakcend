const rm = new (require("../../../utils/RouteManager"))()
const controller = require("../../controllers/timetable/sessionController")

rm.get("/", controller.getAll)
rm.get("/by-id/:id", controller.getById)
rm.get("/get-by-timetable", controller.getByTimetable)
rm.get("/get-by-instructor", controller.getByInstructor)
rm.get("/get-by-current-user", controller.getByCurrentUser)
rm.post("/", controller.createOrUpdate)
rm.patch("/:id", controller.createOrUpdate)
rm.delete("/:id", controller.delete)
rm.delete("/all", controller.deleteAll)
rm.get("/get-time-rang/:id", controller.timerang)
module.exports = rm
