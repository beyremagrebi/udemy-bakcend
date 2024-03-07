const router = require('express').Router();
const { createTypeSalle, getAllTypeSalle, getOneTypeSalle, updateTypeSalle, deleteTypeSallle } = require("../../../controllers/scholarity/faculty/typeSalleController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-type-salle", verifyToken, createTypeSalle);
router.get("/all-type-salles/:scholarityConfigId", verifyToken, getAllTypeSalle);
router.get("/get-one-type-salle/:type-salleId", verifyToken, getOneTypeSalle);
router.put("/update-type-salle/:id", verifyToken, updateTypeSalle);
router.delete("/delete-type-salle/:id", verifyToken, deleteTypeSallle);

module.exports = router;
