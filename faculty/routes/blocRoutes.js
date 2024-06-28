const rm = new (require("../../utils/RouteManager"))()

const {
  createBloc,
  getAllBloc,
  getOneBloc,
  updateBloc,
  deleteBloc,
  getSallesByBloc,
} = require("../controllers/blocController")

rm.post("/create-bloc", createBloc)
rm.get("/all-blocs/:scholarityConfigId", getAllBloc)
rm.get("/salles/:scholarityConfigId/:blocId", getSallesByBloc)
rm.get("/get-one-bloc/:blocId", getOneBloc)
rm.put("/update-bloc/:id", updateBloc)
rm.delete("/delete-bloc/:id", deleteBloc)

module.exports = rm
