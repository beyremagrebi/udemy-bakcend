const rm = new (require("../../../utils/RouteManager"))()
const { createPointage,
    updatePointage, 
    getAllPointages} = require("../../controllers/timetable/pointageController")

rm.post("/createPointage",createPointage)
rm.put("/updatePointage/:id",updatePointage)
rm.get("/get-all-pointage",getAllPointages)






module.exports = rm