const express = require("express");
const router = express.Router();
const { addClasse,addSalleInClasse,getClassesBySearch, addClasses, getClassesByEnterpriseId, updateClasse, getClassesByClassroomId, addSubjectsToClasse, addInstructorsToClasse, deleteClasseById } = require('../controllers/classeControllers.js');
const verifyToken = require("../middlewares/guardAuth.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classe
router.post("/add-classe", verifyToken, addClasse);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
router.post("/add-classes", verifyToken, addClasses);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes
router.get("/get-enterprise-classes/:enterpriseId",verifyToken, getClassesByEnterpriseId);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classId
router.patch("/update-classe/:classeId",verifyToken, updateClasse);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-recherche/:enterpriseId/:salleId
router.get("/get-classes-by-recherche/:enterpriseId/:salleId",verifyToken, getClassesBySearch); // TODO

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-matiers-to-classe/:classId
router.patch("/add-subjects-to-classe/:classeId",verifyToken, addSubjectsToClasse);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-classe/:classId
router.patch("/add-instructors-to-classe/:classeId",verifyToken, addInstructorsToClasse);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
router.delete("/delete-classe/:classeId",verifyToken, deleteClasseById);


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-salle-to-class/:classeId
router.patch("/add-salle-to-class/:classeId",verifyToken, addSalleInClasse)



module.exports = router;