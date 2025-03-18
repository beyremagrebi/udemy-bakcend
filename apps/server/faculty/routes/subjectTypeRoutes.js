const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/subjectTypeController")

rm.get("/", controller.getAll)
rm.post("/", controller.create)
rm.patch("/:id", controller.update)
rm.delete("/", controller.delete)
rm.delete("/all", controller.deleteAll)

module.exports = rm
