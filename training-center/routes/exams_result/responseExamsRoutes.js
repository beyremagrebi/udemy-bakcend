const rm = new (require('../../../utils/RouteManager'))()
const {addResponseExams} = require('../../controllers/exams_resut/responseExamController');

const {upload} = require('../../../middlewares/multer')
rm.post('/exam-depot/:examenId',upload.single('file'),addResponseExams)
module.exports = rm;
