const rm = new (require("../../utils/RouteManager"))()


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
  updateSpecialityDepartement,
} = require("../controllers/resource-management/speciality/index.js")

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-specialities
rm.post("/add-specialities", addSpecialities)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-specialities/:enterpriseId
rm.get("/get-facility-specialities/:facilityId", getAllSpecialities)
// ---------------------------------------------------------------------------------

rm.get("/get-specialities-with-pagination/:facilityId", getSpecialitiesWithPagination)
// ----------------------------------------------------------------------------------------

rm.get("/get-departement-speciality/:departmentId", getSpecialityByDepartementId)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-speciality/:specialitiId
rm.get("/get-speciality/:code", getSpecialitieById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-speciality/:specialityId
rm.patch("/update-speciality/:code", updateSpecialityById)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-speciality/:specialityId
rm.delete("/delete-speciality/:code", deleteSpecialityById)

rm.post("/check-speciality-references/:code", checkSpecialityReferences)

rm.patch("/delete-speciality-references/:code", deleteSpecailityReferences)

rm.patch("/update-speciality-departement/:code", updateSpecialityDepartement)

module.exports = rm
