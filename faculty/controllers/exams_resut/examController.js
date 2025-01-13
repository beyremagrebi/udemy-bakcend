const ClasseFaculty = require('../../models/Classe');
const ExamFaculty = require('../../models/exam_result/Exam')
const mongoose = require('mongoose');

exports.getAllExamsByClass = async (req,res)=>{
  try{
    const {classId} = req.params;
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }
    
    const classe  = await ClasseFaculty.findById(classId);
    if(!classe){
      return res.status(400).json({
        message:"Undefined class",
        Status:404
      })
    }
    const exams = await ExamFaculty.find({ classe: classe._id })
      .populate({
        path: 'subject',
        select: 'name'
      })
      .populate({
        path: 'creator',
        select: 'firstName lastName'
      })
      .populate({
        path: 'classe',
        select: 'name'
      });

    return res.status(200).send(exams);
  }
  catch(err){
    return res.status(500).send("internal Server Error")
  }
}


exports.addNewExamToClass = async (req,res)=>{
  try{
    const {classId} = req.params;
    const {examenType}=req.query;
    const data = req.body;
      if(req.user.role != 'instructor'){
        return res.send(400).json({error: 'You are not allowed For this action'})
      }
    
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }

    if (!['quiz', 'file'].includes(examenType)) {
      return res.status(400).json({ error: 'Invalid examenType. Must be "quiz" or "file".' });
    }

    if (!data.subjectId || !data.creatorId) {
      return res.status(400).json({ error: 'Missing required fields: subjectId and creatorId.' });
    }

    const examFaculty = await ExamFaculty.create(
      {
        classe:classId,
        subject:data.subjectId,
        creator:req.user._id,
        examType:examenType,
        date:data.date

      }
    )

    if(examenType == 'quiz'){
       examFaculty.quiz = data.quizId
    }
    if(examenType == 'file'){
      examFaculty.file = req.file.filename;
   }
    const savedExamen= await examFaculty.save();

    return res.status(200).send(savedExamen);
  }
  catch(err){
    return res.status(500).send("internal Server Error")
  }
}



