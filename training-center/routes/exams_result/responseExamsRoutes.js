const rm = new (require('../../../utils/RouteManager'))()
const {addResponseExams,getAllResponseByExam,deleteResponse,getResponseExam} = require('../../controllers/exams_resut/responseExamController');

const {upload} = require('../../../middlewares/multer')
rm.post('/exam-depot/:examenId',upload.single('file'),addResponseExams)
rm.get('/get-all-response/:examenId',getAllResponseByExam)
rm.get('/get-exam-response/:examenId',getResponseExam)
rm.delete('/delete-response/:responseId',deleteResponse)
module.exports = rm;
