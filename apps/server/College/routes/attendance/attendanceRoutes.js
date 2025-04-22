const rm = new (require("../../../utils/RouteManager.js"))()

const {
  createAttendance,
  getAllAttendances,
  getAttendance,
  updateAttendance,
  deleteAttendance,
  getStudentsByAttendance,
  getAttendanceByClasse,
  getAllAttendancesPagination,
  getAttendanceByClassePagination
} = require("typescript-logics/college/controllers/attendance/attendance.conroller.js")

rm.post("/create-attendance", createAttendance)
rm.get("/all-attendances/:scholarityConfigId", getAllAttendances)
rm.get("/get-one-attendance/:attendanceId", getAttendance)
rm.put("/update-attendance/:attendanceId", updateAttendance)
rm.delete("/delete-attendance/:attendanceId", deleteAttendance)
rm.get("/students-by-attendance/:attendanceId", getStudentsByAttendance)
rm.get("/attendance-by-class/:classId/:scholarityConfigId", getAttendanceByClasse)
rm.get("/all-attendances-pagination/:scholarityConfigId", getAllAttendancesPagination);
rm.get("/attendance-by-classe-pagination/:classId/:scholarityConfigId", getAttendanceByClassePagination);

module.exports = rm
