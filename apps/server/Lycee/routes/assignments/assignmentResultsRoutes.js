const rm = new (require('../../../utils/RouteManager'))()
const {addResultForAssignment,getResultsByStudent} =  require("typescript-logics/lycee/controllersassignment/assignmentResult.controller.js");

rm.post('/add-assignment-result/:responseId',addResultForAssignment);
rm.get('/get-assignment-result-by-student/:studentId',getResultsByStudent);
module.exports = rm
