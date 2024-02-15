const router = require('express').Router();
const { CreateSpecialities, getAllSpecialities, getSpecialitiesByDepartement, getOneSpeciality, deleteSpeciality, updateSpeciality } = require("../../../controllers/scholarity/faculty/specialityController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-speciality", verifyToken, CreateSpecialities);
router.get("/all-specialities/:scholarityConfigId", verifyToken, getAllSpecialities);
router.get("/get-one-speciality/:specialityId", verifyToken, getOneSpeciality);
router.get("/get-specialities-by-departement/:departementId", verifyToken, getSpecialitiesByDepartement);
router.patch("/update-speciality/:id", verifyToken, updateSpeciality);
router.delete("/delete-speciality/:id", verifyToken, deleteSpeciality);
module.exports = router;
