const express = require("express");
const router = express.Router();
const verifyToken = require("../../middlewares/guardAuth.js");

const {
  addSpecialities,
  getAllSpecialities,
  updateSpecialityById,
  deleteSpecialityById,
  getSpecialitieById,
  getSpecialityByDepartementId,
  checkSpecialityReferences,
  deleteSpecailityReferences,
  getSpecialitiesWithPagination,
  updateSpecialityDepartement
} = require("../controllers/resource-management/speciality/index.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
router.post("/add-specialities", verifyToken, addSpecialities);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
router.get(
  "/get-facility-specialities/:facilityId",
  verifyToken,
  getAllSpecialities
);
// ---------------------------------------------------------------------------------

router.get(
  "/get-specialities-with-pagination/:facilityId",
  verifyToken,
  getSpecialitiesWithPagination
);
// ----------------------------------------------------------------------------------------

router.get("/get-departement-speciality/:departmentId",verifyToken,getSpecialityByDepartementId);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-speciality/:specialitiId
router.get("/get-speciality/:code", verifyToken, getSpecialitieById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
router.patch(
  "/update-speciality/:code",
  verifyToken,
  updateSpecialityById
);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
router.delete(
  "/delete-speciality/:code",
  verifyToken,
  deleteSpecialityById
);

router.post("/check-speciality-references/:code",checkSpecialityReferences);

router.patch("/delete-speciality-references/:code",deleteSpecailityReferences);

router.patch("/update-speciality-departement/:code",updateSpecialityDepartement);

module.exports = router;
