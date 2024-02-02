const router = require('express').Router();
const { CreateParcours, getAllParcours, getOneParcours, deleteParcour, updateParcour } = require("../../../controllers/scholarity/faculty/parcoursController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-parcours", verifyToken, CreateParcours);
router.get("/all-parcours/:scholarityConfigId", verifyToken, getAllParcours);
router.get("/get-one-parcours/:parcoursId", verifyToken, getOneParcours);
router.patch("/update-parcour/:id", verifyToken, updateParcour);
router.delete("/delete-parcours/:id", verifyToken, deleteParcour);
module.exports = router;
