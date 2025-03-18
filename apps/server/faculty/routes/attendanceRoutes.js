const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createAttendance,
  getAllAttendances,
  getAttendance,
  updateAttendance,
  deleteAttendance,
  getStudentsByAttendance,
  getAttendanceByClasse,
  getAllAttendancesPagination,
  getAttendanceByClassePagination,
  getStudentsAbsence,
  updateElimintation,
  getAttendancesByStudent,
  getAllSubjectEliminéByStudentId,
  getStudentAttendanceByID
} = require("../controllers/attendanceController.js")

rm.post("/create-attendance", createAttendance)
rm.get("/all-attendances/:scholarityConfigId", getAllAttendances)
rm.get("/get-one-attendance/:attendanceId", getAttendance)
rm.put("/update-attendance/:attendanceId", updateAttendance)
rm.delete("/delete-attendance/:attendanceId", deleteAttendance)
rm.get("/students-by-attendance/:attendanceId", getStudentsByAttendance)
rm.get("/attendance-by-class/:classId/:scholarityConfigId", getAttendanceByClasse)
rm.get("/attendance-by-classe-pagination/:classId/:scholarityConfigId", paginationMiddleware, getAttendanceByClassePagination);
rm.get("/all-attendances-pagination/:scholarityConfigId", paginationMiddleware, getAllAttendancesPagination);
rm.get("/attendance/:classeId/:subjectId", getStudentsAbsence);
rm.put('/attendance-elimination', updateElimintation);
rm.get("/attendances/student/:studentId", getAttendancesByStudent);
rm.get("/eliminated-subjects/:studentId", getAllSubjectEliminéByStudentId);

rm.get("/getAttendanceBystudentId/:studentID", getStudentAttendanceByID);
module.exports = rm
