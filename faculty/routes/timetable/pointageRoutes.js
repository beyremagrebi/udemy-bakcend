const rm = new (require("../../../utils/RouteManager"))()
const { createAttendance, updateAttendance, getAllAttendancebyBloc, updateAttendanceSpecificStatus } = require("../../controllers/timetable/BlocTable/AttendanceControler")
const { generateTablefromBloc, generateTimetable } = require("../../controllers/timetable/BlocTable/generateBlocTable")
const { play, stop, pause,
    updatePointageValidation, 
    getAllPointages,
    getPointagesByUserId,
} = require("../../controllers/timetable/pointageController")

rm.post("/play",play)
rm.put("/stop/:id",stop)
rm.put("/pause/:id",pause)

rm.put("/update-pointage-validation/:id",updatePointageValidation)

// rm.put("/update-pointage-time/:id", updatePointageTime)
rm.get("/get-all-pointage",getAllPointages)
rm.get('/get-pointages-by-user-id/:userId',getPointagesByUserId)


rm.get("/emploidetemps", generateTimetable)   // 
rm.get("/emploifrombloc/:blocId",generateTablefromBloc) //faculty/emploifrombloc/67063c620c6bb7c8c937bbdc?date=24/10/2024&startTimeRange=08:00&endTimeRange=10:00

rm.post('/attendance',createAttendance);

rm.put('/attendance/:attendanceId',updateAttendance);
rm.get('/getAllAttendance/:blocId',getAllAttendancebyBloc)
rm.put('/updateAttendanceSpecificStatus/:attendanceId/:statusId',updateAttendanceSpecificStatus)






module.exports = rm