const rm = new (require("../../utils/RouteManager"))(false)

const {createAndCalculMoyenne,getAllMoyennesByStudent,getMoyenneById} = require("../controllers/moyenneController");

rm.post("/calcul-moyenne", createAndCalculMoyenne);
rm.get("/get-all-moyennes-by-student/:studentId",getAllMoyennesByStudent);
rm.get("/get-moyenne/:id", getMoyenneById);

module.exports = rm;
