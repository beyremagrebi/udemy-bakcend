const rm = new (require("../../utils/RouteManager"))(false)

const controller = require("../controllers/debugController")

rm.get("/users", controller.getUsers)
rm.get("/facility-by-id", controller.getFacilityById)
rm.get("/classes-by-facility", controller.getClassesByFacility)
rm.post("/login", controller.login)
rm.put("/update-user-role", controller.updateUserRole)
rm.put("/update-user-class", controller.updateUserClass)

module.exports = rm