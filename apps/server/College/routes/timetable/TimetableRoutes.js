const {affectSessionsAutomaticallyCollege} = require("typescript-logics/college/controllers/timetable/timetable.controller.js")
const { deleteMainPlannigCollege, updateTimetableDatesByMainPlanningCollege, getValidatedMainPlannigsCollege, updateValidateCollege } = require("typescript-logics/college/controllers/timetable/session.controller.js")

const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

// rm.get("/get-by-class",getByClass)
rm.post("/affect-sessions-automatically",affectSessionsAutomaticallyCollege)
rm.delete("/delete-MainPlannig/:mainPlannigId",deleteMainPlannigCollege)
rm.put("/update-Timetable-Dates/:mainPlanningId",updateTimetableDatesByMainPlanningCollege)
rm.get("/get-Validated-MainPlannigs/:scholarityConfigId",getValidatedMainPlannigsCollege)
rm.put("/updateValidate/:id",updateValidateCollege)






module.exports = rm
