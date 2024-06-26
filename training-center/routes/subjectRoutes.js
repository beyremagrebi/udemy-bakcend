const router = require('express').Router();
const { createSubject, getAllSubjects, getOneSubject, updateSubject, deleteSubject, getInstructorsBySubject, getSubjectsByInstructor, getSubjectsByClasseAndInstructor, addBlockedStudentsToSubject, getSubjectsByClasseAndStudent, getSubjectsByClassByRole, createSubjectsFromExcel } = require("../controllers/subjectController");

const verifyToken = require('../../middlewares/guardAuth');
const { uploadMemory } = require("../../utils/multer-memory.js");

router.post("/create-subject", verifyToken, createSubject);
router.get("/all-subjects/:scholarityConfigId", verifyToken, getAllSubjects);
router.get("/get-one-subject/:subjectId", verifyToken, getOneSubject);
router.put("/update-subject/:id", verifyToken, updateSubject);
router.delete("/delete-subject/:id", verifyToken, deleteSubject);
router.get('/instructors-by-subject/:subjectId', getInstructorsBySubject);
router.get('/subject-by-class/:classId/:userId', verifyToken, getSubjectsByClasseAndStudent);
router.get('/subject-by-Instructor/:instructorId', getSubjectsByInstructor);
router.get('/subject-by-class-and-instructor/:classId/:instructorId', getSubjectsByClasseAndInstructor);
// black list students
router.put('/add-blocked-students-to-subject/:subjectId/:classeId', verifyToken, addBlockedStudentsToSubject);
// route for getting subjects by class and role
router.get('/subjects-by-class-and-role/:classId/:userId', verifyToken, getSubjectsByClassByRole);


router.post('/upload-subjects', verifyToken, uploadMemory.single('file'), createSubjectsFromExcel);

module.exports = router;


