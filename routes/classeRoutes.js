const express = require("express");
const router = express.Router();
const {addClasse,addClasses,addInstructorsToClasse,addSalleInClasse,getClasseById,addSubjectsToClasse,deleteClasseById,getClassesByClassroomId,getClassesByDepartementId,getClassesBySearch,updateClasse } = require('../controllers/resource-management/classe/index');
const verifyToken = require("../middlewares/guardAuth.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classe
router.post("/add-classe", verifyToken, addClasse);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
router.post("/add-classes/:departementId", verifyToken, addClasses);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes
router.get("/get-departement-classes/:departementId",verifyToken, getClassesByDepartementId);

router.get("/get-classe-by-id/:classeId",getClasseById)
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classId
router.patch("/update-classe/:classeId",verifyToken, updateClasse);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-recherche/:enterpriseId/:salleId
router.get("/get-classes-by-recherche/:departementId/:salleId",verifyToken, getClassesBySearch); // TODO

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-matiers-to-classe/:classId
router.patch("/add-subjects-to-classe/:classeId",verifyToken, addSubjectsToClasse);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-classe/:classId
router.patch("/add-instructors-to-classe/:classeId",verifyToken, addInstructorsToClasse);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
router.delete("/delete-classe/:classeId",verifyToken, deleteClasseById);


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-salle-to-class/:classeId
router.patch("/add-salle-to-class/:classeId",verifyToken, addSalleInClasse)



module.exports = router;