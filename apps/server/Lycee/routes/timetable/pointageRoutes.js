const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const { play, stop, pause   ,createPointage,  updatePointageValidation,
       getPointagesByUserId, getLastPointagesByUserId,
        getAllPointages,} = require("../../controllers/timetable/pointageController");
const { getAllAttendancebyBlocLycee, updateAttendanceSpecificStatusLycee, updateAttendanceLycee } = require("typescript-logics/lycee/controllers/timetable/session.controller.js")
const rm = new (require("../../../utils/RouteManager"))()

rm.post("/createPointage_Lycee",createPointage);

rm.post("/play",play);
rm.put("/stop",stop);
rm.put("/pause",pause);

rm.get("/get-all-pointage_Lycee/:id",paginationMiddleware, getAllPointages);
rm.get("/get-pointages-by-user-id_Lycee/:userId",getPointagesByUserId);
rm.get("/get-last-pointage-by-user-id_Lycee",getLastPointagesByUserId);

// rm.put("/update-pointage-validation_Lycee/:id",updatePointageValidation);
rm.put('/attendance/:attendanceId',updateAttendanceLycee);
rm.get('/getAllAttendance/:blocId',getAllAttendancebyBlocLycee)
rm.put('/updateAttendanceSpecificStatus/:attendanceId/:statusId',updateAttendanceSpecificStatusLycee)
// rm.get('/attendance-ByClasseId/:classeId',getAttendanceByClasseId)

module.exports = rm
