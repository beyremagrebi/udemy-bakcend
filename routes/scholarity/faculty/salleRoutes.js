const router = require('express').Router();
const { createSalle, getAllSalle, getOneSalle, updateSalle, deleteSalle, getSallesBySubjectType } = require("../../../controllers/scholarity/faculty/SalleController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-salle", verifyToken, createSalle);
router.get("/all-salles/:scholarityConfigId", verifyToken, getAllSalle);
router.get("/get-one-salle/:type-salleId", verifyToken, getOneSalle);
router.put("/update-salle/:id", verifyToken, updateSalle);
router.delete("/delete-salle/:id", verifyToken, deleteSalle);
router.get("/salles-by-subject-type/:subjectTypeId", verifyToken, getSallesBySubjectType);


module.exports = router;
