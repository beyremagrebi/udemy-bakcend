const rm = new (require('../../../utils/RouteManager'))()
const {addResultForExam,getResultsByStudent} = require('../../controllers/exams_resut/resultController')
rm.post('/add-result-Exam/:responseId',addResultForExam);
rm.get('/get-result-Exam-by-student/:studentId',getResultsByStudent);
module.exports = rm
