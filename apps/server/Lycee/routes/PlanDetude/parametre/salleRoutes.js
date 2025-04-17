const paginationMiddleware = require("../../../../middlewares/paginationMiddleware");
const rm = new (require("../../../../utils/RouteManager"))();
const {
    createSalle,
    getAllSalle,
    getOneSalle,
    updateSalle,
    deleteSalle,
    getAllSallePagination,
    getSallesBySubjectTypee
} = require("../../../controllers/PlansDetude/parametre/salleController");

rm.post("/create-salle", createSalle)
rm.get("/all-salles/:scholarityConfigId", getAllSalle)
rm.get("/all-salles-pagination/:scholarityConfigId", paginationMiddleware, getAllSallePagination);
rm.get("/get-one-salle/:type-salleId", getOneSalle)
rm.put("/update-salle/:id", updateSalle)
rm.delete("/delete-salle/:id", deleteSalle)
rm.get("/salles-by-subject-type/:subjectTypeId", getSallesBySubjectTypee)


module.exports = rm