const ExamFaculty = require('../../models/exam_result/Exam')
const mongoose=require('mongoose');
const ResponseExamFaculty = require('../../models/exam_result/responseExam');
exports.addResponseExams = async(req,res)=>{
  try{
    const {examenId} = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(examenId)) {
      return res.status(400).json({ error: 'Invalid Exam ID format' });
    }
    const examen = await ExamFaculty.findById(examenId);
    if(!examen){
      return res.status(404).send('Examen not found');
    }

    const responseExamFaculty = await ResponseExamFaculty.create(
      {
        student : req.user._id,
        exam:examenId,
        file:req.file.filename

      }
    );

    const savedResponse = await responseExamFaculty.save();
    res.status(200).send(savedResponse);
  }
  catch(err){
    res.status(500).send(err)
  }
}
