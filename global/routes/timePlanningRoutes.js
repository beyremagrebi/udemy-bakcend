const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/timePlanningController")

rm.get("", controller.getAll)
rm.get("/get-by-facility", controller.getByFacility)
rm.post("", controller.create)
rm.patch("/:id", controller.update)
rm.delete("/:id", controller.delete)

module.exports = rm
