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

rm.post("/createPointage_College",createPointage);

rm.post("/play",play);
rm.put("/stop",stop);
rm.put("/pause",pause);

rm.get("/get-all-pointage_College/:id",getAllPointages);
rm.get("/get-pointages-by-user-id_College/:userId",getPointagesByUserId);
rm.get("/get-last-pointage-by-user-id_College",getLastPointagesByUserId);

rm.put("/update-pointage-validation_College/:id",updatePointageValidation);

module.exports = rm
