const rm = new (require("../../../utils/RouteManager"))()
const { createAttendance, updateAttendance, getAllAttendancebyBloc, updateAttendanceSpecificStatus } = require("../../controllers/timetable/BlocTable/AttendanceControler")
const { generateTablefromBloc, generateTimetable } = require("../../controllers/timetable/BlocTable/generateBlocTable")
const { createPointage,
    updatePointage, 
    getAllPointages} = require("../../controllers/timetable/pointageController")

rm.post("/createPointage",createPointage)
rm.put("/updatePointage/:id",updatePointage)
rm.get("/get-all-pointage",getAllPointages)
rm.get("/emploidetemps", generateTimetable)   // 
rm.get("/emploifrombloc/:blocId",generateTablefromBloc) //faculty/emploifrombloc/67063c620c6bb7c8c937bbdc?date=24/10/2024&startTimeRange=08:00&endTimeRange=10:00

rm.post('/attendance',createAttendance);

rm.put('/attendance/:attendanceId',updateAttendance);
rm.get('/getAllAttendance/:blocId',getAllAttendancebyBloc)
rm.put('/updateAttendanceSpecificStatus/:attendanceId/:statusId',updateAttendanceSpecificStatus)






module.exports = rm