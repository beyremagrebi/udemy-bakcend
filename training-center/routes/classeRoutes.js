const rm = new (require("../../utils/RouteManager"))()

const { addClasse } = require("../controllers/ClasseController/addClasee")
const {
  getAllClasses,
  getOneClasse,
  getStudentsByClasse,
  getSubjectsByClasse,
  getUsersByClasseId,
  getClassesByRole,
  getStudentsWithoutClasse,
  getStudentsWithoutClassePagination,
  getClassesByRolePagination,
} = require("../controllers/ClasseController/getClasse")
const { updateClasse, updateStudentInClasse } = require("../controllers/ClasseController/updateClasse")
const { deleteClasse } = require("../controllers/ClasseController/deleteClasse")
const paginationMiddleware = require("../../middlewares/paginationMiddleware");

// Defining the routes for adding a new class
rm.post("/create-classe", addClasse)
// get all classes with scholarityConfigId
rm.get("/get-all-classes/:scholarityConfigId", getAllClasses)
// get one class by id with scholarityConfigId as query parameter
rm.get("/get-classe/:id", getOneClasse)
// get students by class id
rm.get("/classes/:id/students", getStudentsByClasse)
// update class with class id as query parameter
rm.patch("/update-classe/:id", updateClasse)
// update student in class with class id as query parameter
rm.patch("/update-student-in-classe/:id", updateStudentInClasse)
// delete class with class id as query parameter
rm.delete("/delete-classe/:id", deleteClasse)
// Route to get subjects by class ID
rm.get("/classe/:id/subjects", getSubjectsByClasse)

rm.get("/get-students/:facilityId/class/:classeId", getUsersByClasseId)

// Define the route for getting classes by user role
rm.get("/classes/byRole/:scholarityConfigId", getClassesByRole)
rm.get("/classes/byRole-pagination/:scholarityConfigId", paginationMiddleware, getClassesByRolePagination)

// Define the route for getting students without a class by facilityId
rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse)
rm.get("/students-without-classe-pagination/:facilityId", paginationMiddleware, getStudentsWithoutClassePagination);

module.exports = rm
