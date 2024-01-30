const router = require('express').Router();
const { CreateFiliere, getAllFiliere, getOneFiliere,deleteFiliere } = require("../../../controllers/scholarity/faculty/filiereController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-filiere", verifyToken, CreateFiliere);
router.get("/all-filiere/:scholarityConfigId", verifyToken, getAllFiliere);
router.get("/one-filiere/:filiereId", verifyToken, getOneFiliere);
router.delete("/delete-filiere/:id", verifyToken, deleteFiliere);

module.exports = router;
