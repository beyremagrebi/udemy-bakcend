const rm = new (require('../../../utils/RouteManager'))()

const {getAllExamsByClass,addNewExamToClass}= require('../../controllers/exams_resut/examController')

const {upload} = require('../../../middlewares/multer')

rm.get('/get-all-exams/:classId',getAllExamsByClass);
rm.post('/add-new-exam/:classId',upload.single('file'),addNewExamToClass)
module.exports = rm
