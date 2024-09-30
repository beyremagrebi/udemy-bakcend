const rm = new (require("../../utils/RouteManager"))()
const controller = require("../controllers/instructorPlanningController")

rm.get("/", controller.getAll)
rm.get("/get-by-user", controller.getByUser)
rm.post("/", controller.create)
rm.patch("/", controller.update)
rm.delete("/", controller.delete)
rm.delete("/all", controller.deleteAll)

module.exports = rm