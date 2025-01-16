const rm = new (require('../../../utils/RouteManager'))()
const {addResponseExams,getResponseExam} = require('../../controllers/exams_resut/responseExamController');

const {upload} = require('../../../middlewares/multer')
rm.post('/exam-depot/:examenId',upload.single('file'),addResponseExams)
rm.get('/get-exam-response/:examenId',getResponseExam)
module.exports = rm;
