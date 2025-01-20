const rm = new (require('../../../utils/RouteManager'))()
const {addResponseExams,getResponseExam,getAllResponseByExam,deleteResponse} = require('../../controllers/exams_resut/responseExamController');

const {upload} = require('../../../middlewares/multer')
rm.post('/exam-depot/:examenId',upload.any(),addResponseExams)
rm.get('/get-exam-response/:examenId',getResponseExam)
rm.get('/get-all-response/:examenId',getAllResponseByExam)
rm.delete('delete-response/:responseId',deleteResponse)
module.exports = rm;
