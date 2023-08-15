const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/guardAuth.js");

const {
  addSpecialities,
  getAllSpecialities,
  updateSpecialityById,
  deleteSpecialityById,
  getSpecialitieById,
} = require("../controllers/resource-management/speciality/index.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
router.post("/add-specialities/:departementId", verifyToken, addSpecialities);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
router.get(
  "/get-enterprise-specialities/:enterpriseId",
  verifyToken,
  getAllSpecialities
);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-speciality/:specialitiId
router.get("/get-speciality/:specialitiId", verifyToken, getSpecialitieById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
router.patch(
  "/update-speciality/:specialityId",
  verifyToken,
  updateSpecialityById
);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
router.delete(
  "/delete-speciality/:specialitiId",
  verifyToken,
  deleteSpecialityById
);

module.exports = router;
