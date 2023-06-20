const express = require("express");
const router = express.Router();

const { addSpecialities, getAllSpecialities, updateSpecialityById, deleteSpecialityById,getSpecialitieById } = require('../controllers/specialityControllers');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
router.post("/add-specialities/:enterpriseId/:departementId", addSpecialities);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
router.get("/get-enterprise-specialities/:enterpriseId", getAllSpecialities);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-speciality/:specialitiId
router.get("/get-speciality/:specialitiId", getSpecialitieById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
router.patch("/update-speciality/:specialityId", updateSpecialityById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
router.delete("/delete-speciality/:specialitiId", deleteSpecialityById);


module.exports = router;