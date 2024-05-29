const router = require('express').Router();
const { createSubject,getAllSubjects,getOneSubject,updateSubject,deleteSubject,getInstructorsBySubject, getSubjectsByClasse, getSubjectsByInstructor, getSubjectsByClasseAndInstructor } = require("../../../controllers/scholarity/centerFormation/subjectController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-subject", verifyToken, createSubject);
router.get("/all-subjects/:scholarityConfigId", verifyToken, getAllSubjects);
router.get("/get-one-subject/:subjectId", verifyToken, getOneSubject);
router.put("/update-subject/:id", verifyToken, updateSubject);
router.delete("/delete-subject/:id", verifyToken, deleteSubject);
router.get('/instructors-by-subject/:subjectId',getInstructorsBySubject);
router.get('/subject-by-class/:classId',getSubjectsByClasse);
router.get('/subject-by-Instructor/:instructorId',getSubjectsByInstructor);
router.get('/subject-by-class-and-instructor/:classId/:instructorId',getSubjectsByClasseAndInstructor);


module.exports = router;


