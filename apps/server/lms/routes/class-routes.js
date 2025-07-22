const { addClassLms, getAllClassLms, deleteClassLms } = require("../controller/class-controller");


const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-class", addClassLms)
rm.get("/get-all-class", getAllClassLms)
rm.delete("/delete-class", deleteClassLms)
module.exports = rm;