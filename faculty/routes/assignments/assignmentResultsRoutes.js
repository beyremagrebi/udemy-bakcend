const rm = new (require('../../../utils/RouteManager'))()
const {addResultForAssignment,getResultsByStudent} = require('../../controllers/assignments/resultController')
rm.post('/add-result-Exam/:responseId',addResultForAssignment);
rm.get('/get-result-Exam-by-student/:studentId',getResultsByStudent);
module.exports = rm
