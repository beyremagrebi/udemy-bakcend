const { addPeriode, deletePeriod, getAllPeriodes, getOnePeriode, updatePeriod } = require("../../../controllers/scholarity/faculty/periodController");
const verifyToken = require("../../../middlewares/guardAuth");
const routes = require("express").Router();

routes.post("/create-periode", verifyToken, addPeriode);
routes.get("/all-periodes/:scholarityConfigId", verifyToken, getAllPeriodes);
routes.get("/one-periode/:id", verifyToken, getOnePeriode);
routes.patch("/update-periode/:id", verifyToken, updatePeriod);
routes.delete("/delete-periode/:id", verifyToken, deletePeriod);

module.exports = routes;
