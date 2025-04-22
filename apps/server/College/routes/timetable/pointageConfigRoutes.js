const { getInstructorSessionsCollege } = require("typescript-logics/college/controllers/timetable/session.controller.js");
const { createPointageConfig,
  getAllPointageConfigs,
  getPointageConfigById,
  updatePointageConfig,
  updateValidationPointageConfig,
  deletePointageConfig,
  getValidatePointage } = require("../../controllers/timetable/PointageConfigController")

  const rm = new (require("../../../utils/RouteManager"))()


rm.post("/Create-Pointage-Config_College",createPointageConfig);
rm.get('/Get-all-Pointage-Config_College/:id',getAllPointageConfigs);
rm.get('/get-Pointage-Config-byId_College/:id',getPointageConfigById);
rm.put('/update-Pointage-Config_College/:id',updatePointageConfig);
rm.put('/update-Validate-Pointage-Config_College/:id',updateValidationPointageConfig);
rm.delete('/Delete-Pointage-Config_College/:id',deletePointageConfig);
rm.get("/getInstructorSessions",getInstructorSessionsCollege)

rm.get("/get-Validate-Pointage-Config_College",getValidatePointage);

module.exports = rm
