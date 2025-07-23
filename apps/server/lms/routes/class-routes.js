const { addClassLms, getClassesByRole, deleteClassLms, updateClass, getClassById } = require("../controller/class-controller");


const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-class", addClassLms)
rm.put("/update-class/:classId", updateClass)
rm.get("/get-classes-by-role", getClassesByRole)
rm.get("/get-one-classe/:classId", getClassById)
rm.delete("/delete-class/:classId", deleteClassLms)
module.exports = rm;