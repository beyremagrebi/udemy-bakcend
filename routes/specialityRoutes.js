const express = require("express");
const router = express.Router();

const { addSpecialities, getAllSpecialities, updateSpecialityById, deleteSpecialityById } = require('../controllers/specialityControllers');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
router.post("/add-specialities", addSpecialities);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
router.get("/get-enterprise-specialities/:enterpriseId", getAllSpecialities);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
router.patch("/update-speciality/:specialityId", updateSpecialityById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
router.delete("/delete-speciality/:specialityId", deleteSpecialityById);


module.exports = router;