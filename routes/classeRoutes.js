const express = require("express");
const router = express.Router();
const { addClasse, getClassesByEnterpriseId, updateClasse, addMatiersToClasse, deleteClasseById } = require('../controllers/classeControllers.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classe
router.post("/add-classe", addClasse);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes
router.get("/get-enterprise-classes/:enterpriseId", getClassesByEnterpriseId);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classId
router.patch("/update-classe/:classeId", updateClasse);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-matiers-to-classe/:classId
router.patch("/add-matiers-to-classe/:classeId", addMatiersToClasse);


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
router.delete("/delete-classe/:classeId", deleteClasseById);



module.exports = router;