const rm = new (require("../../../utils/RouteManager"))()
const { getByTimetableCollege, deleteSessionCollegee, createOrUpdateCollege, getPlaningActuelByStudentCollege, getPlaningActuelByInstructorIDCollege, getByInstructorCollege } = require("typescript-logics/college/controllers/timetable/session.controller.js")


rm.get("/get-by-timetable", getByTimetableCollege)
rm.delete("/delete/:id", deleteSessionCollegee)
rm.patch("/create-or-update", createOrUpdateCollege)
rm.post("/", createOrUpdateCollege)
rm.get("/get-by-PlaningActuelByStudent/:studentId",getPlaningActuelByStudentCollege)
rm.get("/get-by-PlaningActuelByInstructorID/:instructor",getPlaningActuelByInstructorIDCollege)

rm.get("/get-by-instructor",getByInstructorCollege)

module.exports = rm
