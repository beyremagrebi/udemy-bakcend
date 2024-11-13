const ResultExamFaculty = require('../../models/exam_result/resultExam') 
const ResponseExamFaculty = require('../../models/exam_result/responseExam') 
const mongoose = require('mongoose');
exports.addResultForExam = async (req,res)=>{
  try{
      const {responseId} = req.params;
      const {note,feedBack,instructorId} = req.body;


    if (!mongoose.Types.ObjectId.isValid(responseId)) {
      return res.status(400).json({ error: 'Invalid ResponseExam ID format' });
    }

    if (!mongoose.Types.ObjectId.isValid(instructorId)) {
      return res.status(400).json({ error: 'Invalid Instuctor ID format' });
    }
    
      const responseExam = await ResponseExamFaculty.findById(responseId);

      const result = await ResultExamFaculty.create({
        response:responseExam._id,
        student : responseExam.student,
        instructor:instructorId,
        note:note,
        feedback:feedBack
      });

      const savedResult = await result.save()

      
      res.status(200).send(savedResult);


  }
  catch(err){
    res.status(500).send(err);
  }
}

exports.getResultsByStudent = async (req,res) =>{
  try{
     const {studentId} = req.params;
     const result = await ResultExamFaculty.find({ student: studentId })
     .populate({
       path: 'response',
       select:'exam',
       populate: {
         path: 'exam',
         model: 'ExamFaculty',
         select:'subject examType',
         populate:{
          path:'subject',
          model: 'SubjectFaculty',
          select:'name'
         },
       }
     });

    return res.status(200).send(result);
  }
  catch(err){
    return res.status(500).send("internal server error");
  }
}
