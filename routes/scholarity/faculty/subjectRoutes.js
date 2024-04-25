const {
  addSubject,
  updateSubject,
  deleteSubject,
  getAllSubjects,
  getOneSubject,
  getSubjectTypesByInstructor,
} = require("../../../controllers/scholarity/faculty/subjectController");
const verifyToken = require("../../../middlewares/guardAuth");
const router = require("express").Router();

router.post("/create-subject", verifyToken, addSubject);
router.get("/all-subjects/:scholarityConfigId", verifyToken, getAllSubjects);
router.get("/one-subject/:id", verifyToken, getOneSubject);
router.patch("/update-subject/:id", verifyToken, updateSubject);
router.delete("/delete-subject/:id", verifyToken, deleteSubject);
router.get("/subject-types/:instructorId", verifyToken, getSubjectTypesByInstructor);


module.exports = router;
