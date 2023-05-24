const express = require("express");
const router = express.Router();

const { addMatiere, addMatieres, getEnterpriseMatiers, updateMatiere, deleteMatiereById } = require("../controllers/matiereControllers");
const verifyToken = require("../middlewares/guardAuth.js");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-matiere
router.post("/add-matiere", verifyToken, addMatiere);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-matiere
router.post("/add-matieres", verifyToken, addMatieres);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-matieres/:enterpriseId
router.get("/get-enterprise-matieres/:enterpriseId", getEnterpriseMatiers);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-matiere/:matiereId
router.patch("/update-matiere/:matiereId", updateMatiere);

// instructor & matiere relation endpoint

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-matiere/:matiereId
router.delete("/delete-matiere/:matiereId", deleteMatiereById);

module.exports = router;