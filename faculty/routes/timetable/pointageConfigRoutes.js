const { createPointageConfig, getAllPointageConfigs, getPointageConfigById, updatePointageConfig, deletePointageConfig } = require("../../controllers/timetable/PointageConfigController")

const rm = new (require("../../../utils/RouteManager"))()

rm.post("Create-Pointage-Config",createPointageConfig)
rm.get('/Get-all-Pointage-Config/:id',getAllPointageConfigs)
rm.get('/get-Pointage-Config-byId/:id',getPointageConfigById)
rm.put('/update-Pointage-Config/:id',updatePointageConfig)
rm.delete('/Delete-Pointage-Config/:id',deletePointageConfig)





module.exports = rm