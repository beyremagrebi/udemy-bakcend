const rm = new (require("../../utils/RouteManager"))()

const {
  createDomaine,
  getAllDomain,
  getOneDomain,
  updateDomain,
  deleteDomaine,
} = require("../controllers/domaineController")


rm.post("/create-domaine", createDomaine)
rm.get("/all-domaines/:scholarityConfigId", getAllDomain)
rm.get("/get-one-domaine/:domaineId", getOneDomain)
rm.put("/update-domaine/:id", updateDomain)
rm.delete("/delete-domaine/:id", deleteDomaine)

module.exports = rm
