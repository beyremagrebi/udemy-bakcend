const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/teachingController")

rm.get("/", controller.getAll)
rm.get("/by-id/:id", controller.getById)
rm.post("/", controller.create)
rm.patch("/", controller.update)
rm.delete("/:id", controller.delete)
rm.delete("/all", controller.deleteAll)

module.exports = rm
