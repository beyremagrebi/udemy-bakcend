const router = require("express").Router();

const verifyToken = require("../../middlewares/guardAuth");
const { addClasse, deleteClasse, getAllClasses, getOneClasse, updateClasse, updateStudentInClasse,getStudentsByClasse, getStudentsWithoutClasse, getUsersByClasseId, getClassesByRole } = require("../controllers/classeController");

router.post("/create-classe", verifyToken, addClasse);
router.get("/get-all-classes/:scholarityConfigId", verifyToken, getAllClasses);
router.get("/get-classe/:id", verifyToken, getOneClasse);
router.get('/classes/:id/students', verifyToken,getStudentsByClasse);
router.patch("/update-classe/:id", verifyToken, updateClasse);
router.patch("/update-student-in-classe/:id", verifyToken, updateStudentInClasse);
router.delete("/delete-classe/:id", verifyToken, deleteClasse);
router.get("/get-students-without-classe/:facilityId",verifyToken, getStudentsWithoutClasse);
router.get("/get-students/:facilityId/class/:classeId", getUsersByClasseId);
router.get('/get-classes-by-role/:userId',getClassesByRole);


module.exports = router;
