const rm = new (require("../../../utils/RouteManager"))()
const controller = require("../../controllers/timetable/sessionController")

rm.get("/", controller.getAll)
rm.get("/by-id/:id", controller.getById)
rm.get("/get-by-timetable", controller.getByTimetable)
rm.get("/get-by-instructor", controller.getByInstructor)
rm.post("/", controller.create)
rm.patch("/:id", controller.update)
rm.delete("/:id", controller.delete)
rm.delete("/all", controller.deleteAll)

module.exports = rm
