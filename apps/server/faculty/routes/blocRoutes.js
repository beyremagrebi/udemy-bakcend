const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createBloc,
  getAllBloc,
  getOneBloc,
  updateBloc,
  deleteBloc,
  getSallesByBloc,
  getAllBlocPagination,
} = require("../controllers/blocController.js")

rm.post("/create-bloc", createBloc)
rm.get("/all-blocs/:scholarityConfigId", getAllBloc)
rm.get("/salles/:scholarityConfigId/:blocId", getSallesByBloc)
rm.get("/get-one-bloc/:blocId", getOneBloc)
rm.put("/update-bloc/:id", updateBloc)
rm.delete("/delete-bloc/:id", deleteBloc)
rm.get("/all-blocs-pagination/:scholarityConfigId", paginationMiddleware, getAllBlocPagination);


module.exports = rm
