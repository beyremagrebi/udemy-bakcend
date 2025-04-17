const rm = new (require("../../../utils/RouteManager"))()
const {getByTimetableLycee, deleteSessionLycee, createOrUpdateLycee, getPlaningActuelByStudentLycee, getPlaningActuelByInstructorIDLycee, getByInstructorLycee} = require("typescript-logics/lycee/controllers/timetable/session.controller.js")


rm.get("/get-by-timetable", getByTimetableLycee)
rm.delete("/delete/:id", deleteSessionLycee)
rm.patch("/create-or-update", createOrUpdateLycee)
rm.post("/", createOrUpdateLycee)
rm.get("/get-by-PlaningActuelByStudent/:studentId",getPlaningActuelByStudentLycee)
rm.get("/get-by-PlaningActuelByInstructorID/:instructor",getPlaningActuelByInstructorIDLycee)

rm.get("/get-by-instructor",getByInstructorLycee)

module.exports = rm
