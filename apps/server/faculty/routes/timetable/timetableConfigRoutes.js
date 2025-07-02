const paginationMiddleware = require("../../../middlewares/paginationMiddleware")
const RouteManager = require("../../../utils/RouteManager")
const rm = new RouteManager()

const controller = require("../../controllers/timetable/timetableConfigController")
const { getMainPlanningByConfigId, getEmploiByMainPlannigID, voteMainPlaning } = require("../../controllers/timetable/timetableController")

rm.get("/", controller.getAll)
rm.get("/by-id", controller.getById)
rm.get("/by-facility/:facilityId", controller.getByFacility)
rm.get("/get-time-range/:id", controller.timeRange)
rm.post("/", controller.create)
rm.patch("/", controller.update)
rm.delete("/", controller.delete)
rm.delete("/all", controller.deleteAll)
rm.get("/get-MainPlannig-ConfigId/:configId",paginationMiddleware, getMainPlanningByConfigId)
rm.get("/get-EmploiDetemps/:PlannigId",getEmploiByMainPlannigID)
rm.post("/voteMainPlaning",voteMainPlaning)

module.exports = rm
