const router = require('express').Router();
const { CreateFiliere, getAllFiliere, getOneFiliere, deleteFiliere, updateFiliere } = require("../../../controllers/scholarity/faculty/filiereController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-filiere", verifyToken, CreateFiliere);
router.get("/all-filiere/:scholarityConfigId", verifyToken, getAllFiliere);
router.get("/one-filiere/:filiereId", verifyToken, getOneFiliere);
router.patch("/update-filiere/:id", verifyToken, updateFiliere);
router.delete("/delete-filiere/:id", verifyToken, deleteFiliere);

module.exports = router;
