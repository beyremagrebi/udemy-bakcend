const express = require("express");
const router = express.Router();

const { addSubject, addSubjects, getEnterpriseSubjects, updateSubject, addinstructorsToSubject, deleteSubjectById } = require("../controllers/subjectControllers");
const verifyToken = require("../middlewares/guardAuth.js");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
router.post("/add-subject", verifyToken, addSubject);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
router.post("/add-subjects", verifyToken, addSubjects);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-subjects/:enterpriseId
router.get("/get-enterprise-subjects/:enterpriseId", getEnterpriseSubjects);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId
router.patch("/update-subject/:subjectId", updateSubject);


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-subject/:subjectId
router.patch("/add-instructors-to-subject/:subjectId", addinstructorsToSubject);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:subjectId
router.delete("/delete-subject/:subjectId", deleteSubjectById);

module.exports = router;