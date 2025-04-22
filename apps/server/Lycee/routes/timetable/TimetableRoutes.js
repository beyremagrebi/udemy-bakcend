const {affectSessionsAutomaticallyLycee} = require("typescript-logics/lycee/controllers/timetable/timetable.controller.js")
const {getAllAttendancebyBlocLycee,deleteMainPlannigLycee, updateTimetableDatesByMainPlanningLycee, getValidatedMainPlannigsLycee, updateValidateLycee} = require("typescript-logics/lycee/controllers/timetable/session.controller.js")

const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

// rm.get("/get-by-class",getByClass)
rm.post("/affect-sessions-automatically",affectSessionsAutomaticallyLycee)
rm.delete("/delete-MainPlannig/:mainPlannigId",deleteMainPlannigLycee)
rm.put("/update-Timetable-Dates/:mainPlanningId",updateTimetableDatesByMainPlanningLycee)
rm.get("/get-Validated-MainPlannigs/:scholarityConfigId",getValidatedMainPlannigsLycee)
rm.put("/updateValidate/:id",updateValidateLycee)







module.exports = rm
