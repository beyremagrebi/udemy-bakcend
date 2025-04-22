const { getInstructorSessionsLycee } = require("typescript-logics/lycee/controllers/timetable/session.controller.js");
const { createPointageConfig,
     getAllPointageConfigs,
     getPointageConfigById,
     updatePointageConfig,
     updateValidationPointageConfig,
     deletePointageConfig,
     getValidatePointage } = require("../../controllers/timetable/PointageConfigController")

     const rm = new (require("../../../utils/RouteManager"))()


rm.post("/Create-Pointage-Config_Lycee",createPointageConfig);
rm.get('/Get-all-Pointage-Config_Lycee/:id',getAllPointageConfigs);
rm.get('/get-Pointage-Config-byId_Lycee/:id',getPointageConfigById);
rm.put('/update-Pointage-Config_Lycee/:id',updatePointageConfig);
rm.put('/update-Validate-Pointage-Config_Lycee/:id',updateValidationPointageConfig);
rm.delete('/Delete-Pointage-Config_Lycee/:id',deletePointageConfig);
rm.get("/getInstructorSessions",getInstructorSessionsLycee)
rm.get("/get-Validate-Pointage-Config_Lycee",getValidatePointage);

module.exports = rm
