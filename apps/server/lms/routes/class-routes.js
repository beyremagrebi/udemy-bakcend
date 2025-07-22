const { addClassLms, getClassesByRole, deleteClassLms, updateClass } = require("../controller/class-controller");


const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-class", addClassLms)
rm.put("/update-class/:classId", updateClass)
rm.get("/get-classes-by-role", getClassesByRole)
rm.delete("/delete-class/:classId", deleteClassLms)
module.exports = rm;