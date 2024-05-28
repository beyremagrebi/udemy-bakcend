const router = require('express').Router();
const { createSubject,getAllSubjects,getOneSubject,updateSubject,deleteSubject,getInstructorsBySubject } = require("../../../controllers/scholarity/centerFormation/subjectController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-subject", verifyToken, createSubject);
router.get("/all-subjects/:scholarityConfigId", verifyToken, getAllSubjects);
router.get("/get-one-subject/:subjectId", verifyToken, getOneSubject);
router.put("/update-subject/:id", verifyToken, updateSubject);
router.delete("/delete-subject/:id", verifyToken, deleteSubject);
router.get('/instructors-by-subject/:subjectId',getInstructorsBySubject);


module.exports = router;


