const express = require("express");
const router = express.Router();
const {
  addInstructorsToClasse,
  addSalleInClasse,
  getClasseById,
  addSubjectsToClasse,
  deleteClasseById,
  getClassesByFacilityId,
  getClassesBySearch,
  updateClasse,
  getClassesByLevel,
  addDepartementToClasse,
  addLevelToClasse,
  addSpecialityToClasse,
  addStudentsToClasse,
  getClassesByPagination,
  updateClasseSemester
} = require("../controllers/resource-management/classe/index");
const verifyToken = require("../../middlewares/guardAuth.js");
const { createClasses } = require("../controllers/resource-management/classe/addClasse");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
router.post("/add-classes", verifyToken, createClasses);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes
router.get(
  "/get-facility-classes/:facilityId",
  verifyToken,
  getClassesByFacilityId
);
// --------------------------------------------------------------------
router.get("/get-classes-by-pagination/:facilityId",verifyToken, getClassesByPagination);

router.get("/get-classe-by-id/:code", getClasseById);
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classId
router.patch("/update-classe/:code", verifyToken, updateClasse);
// ---------------------------------------------------------------------------------------------------
router.patch("/add-departement-to-classe/:classeId", verifyToken, addDepartementToClasse);
// ---------------------------------------------------------------------------------------------------
router.patch("/add-level-to-classe/:classeId", verifyToken, addLevelToClasse);
// ---------------------------------------------------------------------------------------------------
router.patch("/add-speciality-to-classe/:classeId", verifyToken, addSpecialityToClasse);
// ---------------------------------------------------------------------------------------------------
router.patch("/add-students-to-classe/:code", verifyToken, addStudentsToClasse);

router.patch("/update-classe-semester/:code",verifyToken,updateClasseSemester)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-recherche/:enterpriseId/:salleId
router.get(
  "/get-classes-by-recherche/:departementId/:salleId",
  verifyToken,
  getClassesBySearch
); // TODO

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-matiers-to-classe/:classId
router.patch(
  "/add-subjects-to-classe/:classeId",
  verifyToken,
  addSubjectsToClasse
);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-classe/:classId
router.patch(
  "/add-instructors-to-classe/:classeId",
  verifyToken,
  addInstructorsToClasse
);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
router.delete("/delete-classe/:code", verifyToken, deleteClasseById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-salle-to-class/:classeId
router.patch("/add-salle-to-class/:classeId", verifyToken, addSalleInClasse);



router.get("/get-levles-classes/:level",getClassesByLevel)

module.exports = router;
