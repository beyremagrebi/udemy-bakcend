const express = require("express");
const router = express.Router();
const { addClasse, addClasses, getClassesByEnterpriseId, updateClasse, addMatiersToClasse, addInstructorsToClasse, deleteClasseById } = require('../controllers/classeControllers.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classe
router.post("/add-classe", addClasse);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
router.post("/add-classes", addClasses);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes
router.get("/get-enterprise-classes/:enterpriseId", getClassesByEnterpriseId);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classId
router.patch("/update-classe/:classeId", updateClasse);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-matiers-to-classe/:classId
router.patch("/add-matiers-to-classe/:classeId", addMatiersToClasse);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-classe/:classId
router.patch("/add-instructors-to-classe/:classeId", addInstructorsToClasse);


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
router.delete("/delete-classe/:classeId", deleteClasseById);



module.exports = router;