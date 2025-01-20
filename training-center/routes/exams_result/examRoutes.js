const rm = new (require('../../../utils/RouteManager'))()

const {getAllExamsByClass,addNewExamToClass,deleteExam}= require('../../controllers/exams_resut/examController')

const {upload} = require('../../../middlewares/multer')

rm.get('/get-all-exams/:classId',getAllExamsByClass);
rm.post('/add-new-exam/:classId',upload.any(),addNewExamToClass);
rm.delete('/delete-exam/:examenId',deleteExam)
module.exports = rm
