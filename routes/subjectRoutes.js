const express = require("express");
const router = express.Router();

const {
  addinstructorsToSubject,
  deleteSubjectById,
  getFacilitySubjects,
  getSubjectById,
  updateSubject,
  getUsersSubjects,
  getSubjectsWithPagination
} = require("../controllers/resource-management/subject/index");
const verifyToken = require("../middlewares/guardAuth.js");
const { createSubjectss } = require("../controllers/resource-management/subject/addSubject");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
router.post("/add-subjects", verifyToken, createSubjectss);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
// router.post("/add-subjects/:moduleId", verifyToken, addSubjects);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-subject-by-id/:subjectId
router.get("/get-subject-by-id/:subjectId", verifyToken, getSubjectById);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-subjects/:enterpriseId
router.get(
  "/get-facility-subjects/:facilityId",
  verifyToken,
  getFacilitySubjects
);
router.get(
  "/get-subjects-with-pagination/:facilityId",
  verifyToken,
  getSubjectsWithPagination
);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId
router.patch("/update-subject/:subjectId", verifyToken, updateSubject);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-subject/:subjectId
router.patch(
  "/add-instructors-to-subject/:subjectId",
  verifyToken,
  addinstructorsToSubject
);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:subjectId
router.delete("/delete-subject/:subjectId", verifyToken, deleteSubjectById);



//---------------
router.get("/get-users-subjects/:facilityId",verifyToken,getUsersSubjects)

module.exports = router;
