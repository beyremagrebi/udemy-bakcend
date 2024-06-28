const rm = new (require("../../../utils/RouteManager"))()
const controller = require("../../controllers/timetable/planningController")

rm.get("/", controller.getAll)
rm.get("/get-by-user", controller.getByUser)
rm.post("/", controller.create)
rm.patch("/:id", controller.update)
rm.delete("/:id", controller.delete)
rm.delete("/all", controller.deleteAll)

module.exports = rm
