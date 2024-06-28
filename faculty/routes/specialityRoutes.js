const rm = new (require("../../utils/RouteManager"))()

const {
  CreateSpecialities,
  getAllSpecialities,
  getSpecialitiesByDepartement,
  getOneSpeciality,
  deleteSpeciality,
  updateSpeciality,
} = require("../controllers/specialityController")

rm.post("/create-speciality", CreateSpecialities)
rm.get("/all-specialities/:scholarityConfigId", getAllSpecialities)
rm.get("/get-one-speciality/:specialityId", getOneSpeciality)
rm.get("/get-specialities-by-departement/:departementId", getSpecialitiesByDepartement)
rm.patch("/update-speciality/:id", updateSpeciality)
rm.delete("/delete-speciality/:id", deleteSpeciality)

module.exports = rm
