const { play, 
    stop, 
    pause, 
    getAllPointages, 
    getPointagesByUserId, 
    getLastPointagesByUserId, 
    updatePointageValidation,
    createPointage, 
    } = require("../../controllers/timetable/PointageConfigController")

const rm = new (require("../../../utils/RouteManager"))()

rm.post("/createPointage",createPointage);

rm.post("/play",play);
rm.put("/stop",stop);
rm.put("/pause",pause);

rm.get("/get-all-pointage/:id",getAllPointages);
rm.get("/get-pointages-by-user-id/:userId",getPointagesByUserId);
rm.get("/get-last-pointage-by-user-id",getLastPointagesByUserId);

rm.put("/update-pointage-validation/:id",updatePointageValidation);

module.exports = rm
