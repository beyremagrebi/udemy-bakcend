const rm = new (require("../../../../utils/RouteManager"))();
const paginationMiddleware = require("../../../../middlewares/paginationMiddleware");

const {
    createTypeSalle,
    getAllTypeSalle,
    getOneTypeSalle,
    updateTypeSalle,
    deleteTypeSalle,
    getAllTypeSallePagination,
} = require("../../../controllers/PlansDetude/parametre/typeSalleController")

rm.post("/create-type-salle", createTypeSalle)
rm.get("/all-type-salles/:scholarityConfigId", getAllTypeSalle)
rm.get("/all-type-salles-pagination/:scholarityConfigId", paginationMiddleware, getAllTypeSallePagination);
rm.get("/get-one-type-salle/:type-salleId", getOneTypeSalle)
rm.put("/update-type-salle/:id", updateTypeSalle)
rm.delete("/delete-type-salle/:id", deleteTypeSalle)

module.exports = rm
