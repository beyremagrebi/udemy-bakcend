const rm = new (require('../../../utils/RouteManager'))()

const {getAllExamsByClass,addNewExamToClass,deleteExam,updateExam}= require('../../controllers/exams_resut/examController')

const {upload} = require('../../../middlewares/multer')

rm.get('/get-all-exams/:classId',getAllExamsByClass);
rm.post('/add-new-exam/:classId',upload.any(),addNewExamToClass);
rm.put('/update-exam/:examenId',upload.any(),updateExam)
rm.delete('/delete-exam/:examenId',deleteExam)
module.exports = rm
