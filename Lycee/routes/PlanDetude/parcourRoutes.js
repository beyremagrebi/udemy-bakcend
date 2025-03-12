const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const rm = new (require("../../../utils/RouteManager"))();
const { createParcour, deleteParcour, getAllParcours, getAllParcoursPagination, getOneParcour, updateParcour } = require("../../controllers/PlansDetude/parcourController");

rm.post("/create-parcour", createParcour);
rm.get("/all-parcours/:scholarityConfigId", getAllParcours);
rm.get("/all-parcours-pagination/:scholarityConfigId", paginationMiddleware, getAllParcoursPagination);
rm.get("/get-one-parcour/:id", getOneParcour);
rm.patch("/update-parcours/:id", updateParcour);
rm.delete("/delete-parcours/:id", deleteParcour);

module.exports = rm;
