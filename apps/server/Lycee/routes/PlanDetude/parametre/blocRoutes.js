const paginationMiddleware = require("../../../../middlewares/paginationMiddleware");
const { addBloc,
    getOneBloc,
    getAllBloc,
    updateBloc,
    deleteBloc,
    getSallesByBloc,
    getAllBlocPagination,
    getBlocBySubjectType,
    getInstructorBySubjectType,
} = require("../../../controllers/PlansDetude/parametre/blocController")

const rm = new (require("../../../../utils/RouteManager"))();

rm.post("/create-bloc", addBloc)
rm.get("/all-blocs/:scholarityConfigId", getAllBloc)
rm.get("/salles/:scholarityConfigId/:blocId", getSallesByBloc)
rm.get("/get-one-bloc/:blocId", getOneBloc)
rm.put("/update-bloc/:id", updateBloc)
rm.delete("/delete-bloc/:id", deleteBloc)
rm.get("/get-bloc-bySubjectType/:id", getBlocBySubjectType)
rm.get("/get-Instructor-bySubjectType/:id", getInstructorBySubjectType)
rm.get("/all-blocs-pagination/:scholarityConfigId", paginationMiddleware, getAllBlocPagination);

module.exports = rm
