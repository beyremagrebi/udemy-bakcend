const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware")
const {
  createAttendance,
  getAllAttendances,
  getAttendance,
  updateAttendance,
  deleteAttendance,
  getStudentsByAttendance,
  getAttendanceByClasse,
  getAttendanceByClassePagination,
  getAttendancesByStudent,
} = require("../controllers/AttendanceController")

rm.post("/create-attendance", createAttendance)
rm.get("/all-attendances/:scholarityConfigId", getAllAttendances)
rm.get("/get-one-attendance/:attendanceId", getAttendance)
rm.put("/update-attendance/:attendanceId", updateAttendance)
rm.delete("/delete-attendance/:attendanceId", deleteAttendance)
rm.get("/students-by-attendance/:attendanceId", getStudentsByAttendance)
rm.get("/attendance-by-class/:classId/:scholarityConfigId", getAttendanceByClasse)
rm.get("/attendance-by-class-pagination/:classId/:scholarityConfigId",paginationMiddleware, getAttendanceByClassePagination)
rm.get("/attendances/student/:studentId", getAttendancesByStudent);

module.exports = rm
