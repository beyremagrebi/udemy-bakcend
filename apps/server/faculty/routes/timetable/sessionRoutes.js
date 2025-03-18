const rm = new (require("../../../utils/RouteManager"))()
const controller = require("../../controllers/timetable/sessionController")

rm.get("/", controller.getAll)
rm.get("/by-id/:id", controller.getById)
rm.get("/get-by-timetable", controller.getByTimetable)
rm.get("/get-by-instructor", controller.getByInstructor)
rm.get("/get-by-current-user", controller.getByCurrentUser)
rm.post("/", controller.createOrUpdate)
rm.patch("/create-or-update", controller.createOrUpdate)
rm.delete("/delete/:id", controller.delete)
rm.delete("/all", controller.deleteAll)
rm.get("/get-by-PlaningActuelByInstructorID/:instructor",controller.getPlaningActuelByInstructorID)
rm.get("/get-by-PropostionsByInstructorID/:ScholarityConfig",controller.getPropostionsByInstructorID)
rm.get("/get-by-PlaningActuelByStudent/:studentId",controller.getPlaningActuelByStudent)
rm.get("get-MainPlannig-Forstudents/:studentId",controller.getMainPlannigByResponsable)

module.exports = rm
