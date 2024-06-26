const router = require('express').Router();
const { GetPlan } = require('../controllers/getPlan');
const { CreateParcours, getAllParcours, getOneParcours, deleteParcour, updateParcour, getParcourByLevel, GetAllParcoursByFiltrage,getSousPeriodByParcours, getClassesByParcour } = require("../controllers/parcoursController");

const verifyToken = require('../../middlewares/guardAuth');


router.post("/create-parcours", verifyToken, CreateParcours);
router.get("/all-parcours/:scholarityConfigId", verifyToken, getAllParcours);
router.get("/get-one-parcours/:parcoursId", verifyToken, getOneParcours);
router.get("/get-parcours-by-level/:levelId", verifyToken, getParcourByLevel);
router.get("/get-sous-period-by-parcours/:parcoursId", verifyToken, getSousPeriodByParcours);
router.get("/get-parcours-by-filtrage/:scholarityConfigId", verifyToken, GetAllParcoursByFiltrage);
router.get("/get-plan/:scholarityConfigId", verifyToken,GetPlan);
router.patch("/update-parcour/:id", verifyToken, updateParcour);
router.delete("/delete-parcours/:id", verifyToken, deleteParcour);

router.get("/get-classes-by-parcours/:parcoursId", verifyToken, getClassesByParcour); 

module.exports = router;
