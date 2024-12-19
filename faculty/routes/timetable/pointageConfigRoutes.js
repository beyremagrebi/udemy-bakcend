const { getInstructorSessions } = require("../../controllers/timetable/BlocTable/AttendanceControler")
const { createPointageConfig, getAllPointageConfigs, getPointageConfigById, updatePointageConfig, deletePointageConfig, updateValidationPointageConfig, getValidatePointage } = require("../../controllers/timetable/PointageConfigController")

const rm = new (require("../../../utils/RouteManager"))()

rm.post("/Create-Pointage-Config",createPointageConfig)
rm.get('/Get-all-Pointage-Config/:id',getAllPointageConfigs)
rm.get('/get-Pointage-Config-byId/:id',getPointageConfigById)
rm.put('/update-Pointage-Config/:id',updatePointageConfig)
rm.put('/update-Validate-Pointage-Config/:id',updateValidationPointageConfig)
rm.delete('/Delete-Pointage-Config/:id',deletePointageConfig)

rm.get("/get-Validate-Pointage-Config",getValidatePointage)
rm.get("/getInstructorSessions",getInstructorSessions)



module.exports = rm