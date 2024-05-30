const router = require('express').Router();


const { getAttendanceByClasse } = require('../../../controllers/scholarity/centerFormation/AttendanceController');
const { createAttendance, getAllAttendances, getAttendance, updateAttendance, deleteAttendance, getStudentsByAttendance } = require('../../../controllers/scholarity/faculty/AttendanceController');
const verifyToken = require('../../../middlewares/guardAuth');

router.post("/create-attendance", verifyToken, createAttendance);
router.get("/all-attendances/:scholarityConfigId", verifyToken, getAllAttendances);
router.get("/get-one-attendance/:attendanceId", verifyToken, getAttendance);
router.put("/update-attendance/:attendanceId", verifyToken, updateAttendance);
router.delete("/delete-attendance/:attendanceId", verifyToken, deleteAttendance);
router.get('/students-by-attendance/:attendanceId', verifyToken, getStudentsByAttendance);
router.get('/attendance-by-class/:classId', verifyToken, getAttendanceByClasse);

module.exports = router;
