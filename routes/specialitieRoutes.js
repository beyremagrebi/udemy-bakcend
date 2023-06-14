const route = require("express").Router();
const {
  createSpeciality,
  deleteSpeciality,
  getAllSpecialitiesWithDepartement,
  getAllSpecialitiesWithEnterprise,
  getOneSpecialitie,
  updateSpecialitie,
} = require("../controllers/specialityController");

route.post("/create-specialitie/:enterpriseId", createSpeciality);
route.get(
  "/get-all-specialities-with-departement/:departementId",
  getAllSpecialitiesWithDepartement
);
route.get(
  "/get-all-specialities-with-enterprise/:enterpriseId",
  getAllSpecialitiesWithEnterprise
);
route.get("/get-one-specialitie/:specialityId", getOneSpecialitie);
route.patch("/update-specialitie/:specialityId", updateSpecialitie);
route.delete(
  "/delete-specialitie/:specialityId/:enterpriseId/:departementId",
  deleteSpeciality
);
module.exports = route;
