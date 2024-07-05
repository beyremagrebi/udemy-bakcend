const rm = new (require("../../utils/RouteManager"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createDomaine,
  getAllDomain,
  getOneDomain,
  updateDomain,
  deleteDomaine,
  getAllDomainPagination,
} = require("../controllers/domaineController")


rm.post("/create-domaine", createDomaine)
rm.get("/all-domaines/:scholarityConfigId", getAllDomain)
rm.get("/get-one-domaine/:domaineId", getOneDomain)
rm.put("/update-domaine/:id", updateDomain)
rm.delete("/delete-domaine/:id", deleteDomaine)
rm.get("/all-domaines-pagination/:scholarityConfigId", paginationMiddleware, getAllDomainPagination); 

module.exports = rm
