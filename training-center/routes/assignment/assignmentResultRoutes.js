const rm = new (require('../../../utils/RouteManager'))()
const {addResultForAssignment,getResultsByStudent} = require('../../controllers/assignments/assignmentResultController')
rm.post('/add-assignment-result/:responseId',addResultForAssignment);
rm.get('/get-assignment-result-by-student/:studentId',getResultsByStudent);
module.exports = rm
