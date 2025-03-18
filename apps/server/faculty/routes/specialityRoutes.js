const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  CreateSpecialities,
  getAllSpecialities,
  getSpecialitiesByDepartement,
  getOneSpeciality,
  deleteSpeciality,
  updateSpeciality,
  getAllSpecialitiesPagination,
} = require("../controllers/specialityController.js")

rm.post("/create-speciality", CreateSpecialities)
rm.get("/all-specialities/:scholarityConfigId", getAllSpecialities)
rm.get("/get-one-speciality/:specialityId", getOneSpeciality)
rm.get("/get-specialities-by-departement/:departementId", getSpecialitiesByDepartement)
rm.patch("/update-speciality/:id", updateSpeciality)
rm.delete("/delete-speciality/:id", deleteSpeciality)
rm.get("/all-specialities-pagination/:scholarityConfigId", paginationMiddleware, getAllSpecialitiesPagination)

module.exports = rm
