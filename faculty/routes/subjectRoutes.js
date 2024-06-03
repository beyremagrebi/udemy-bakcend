const {
  addSubject,
  updateSubject,
  deleteSubject,
  getAllSubjects,
  getOneSubject,
  getSubjectTypesByInstructor,
  getSubjectTypesByClassAndInstructor,
  getSubjectTypesByClass,
  getSubjectsTypesByClassByRole,
} = require("../controllers/subjectController");
const verifyToken = require("../../middlewares/guardAuth");
const router = require("express").Router();

router.post("/create-subject", verifyToken, addSubject);
router.get("/all-subjects/:scholarityConfigId", verifyToken, getAllSubjects);
router.get("/one-subject/:id", verifyToken, getOneSubject);
router.patch("/update-subject/:id", verifyToken, updateSubject);
router.delete("/delete-subject/:id", verifyToken, deleteSubject);
router.get("/subject-types/:instructorId", verifyToken, getSubjectTypesByInstructor);
router.get("/subject-types-by-class/:classId", verifyToken,getSubjectTypesByClass);
router.get('/subject-types-by-class-and-instructor/:classId/:instructorId', getSubjectTypesByClassAndInstructor);

// Route for getting subjects by class and user role
router.get('/subjects-types-by-class-and-role/:classId/:userId', verifyToken, getSubjectsTypesByClassByRole);



module.exports = router;
