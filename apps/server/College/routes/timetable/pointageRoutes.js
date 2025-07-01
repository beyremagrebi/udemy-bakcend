const { getAllAttendancebyBlocCollege, updateAttendanceCollege, updateAttendanceSpecificStatusCollege } = require("typescript-logics/college/controllers/timetable/session.controller.js");
const { play, pause, stop, updatePointageValidation,
  getAllPointages,
  getPointagesByUserId,
  getLastPointagesByUserId,
  createPointage, } = require("../../controllers/timetable/PointageController");
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const rm = new (require("../../../utils/RouteManager"))()

rm.post("/createPointage_College", createPointage);

rm.post("/play", play);
rm.put("/stop", stop);
rm.put("/pause", pause);

rm.get("/get-all-pointage_College/:id", paginationMiddleware, getAllPointages);
rm.get("/get-pointages-by-user-id_College/:userId", getPointagesByUserId);
rm.get("/get-last-pointage-by-user-id_College", getLastPointagesByUserId);

rm.put("/update-pointage-validation_College/:id", updatePointageValidation);
// rm.put('/attendance/:attendanceId',updateAttendance);
rm.get('/getAllAttendance/:blocId',getAllAttendancebyBlocCollege)
// rm.put('/updateAttendanceSpecificStatus/:attendanceId/:statusId',updateAttendanceSpecificStatus)
// rm.get('/attendance-ByClasseId/:classeId',getAttendanceByClasseId)
rm.put('/attendance/:attendanceId',updateAttendanceCollege);
rm.put('/updateAttendanceSpecificStatus/:attendanceId/:statusId',updateAttendanceSpecificStatusCollege)

module.exports = rm
