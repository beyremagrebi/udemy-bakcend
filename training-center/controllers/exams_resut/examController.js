const ClasseCenter = require('../../models/Classe');
const ExamCenter = require('../../models/exam_result/Exam')
const mongoose = require('mongoose');

exports.getAllExamsByClass = async (req,res)=>{
  try{
    const {classId} = req.params;
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }
    
    const classe  = await ClasseCenter.findById(classId);
    if(!classe){
      return res.status(400).json({
        message:"Undefined class",
        Status:404
      })
    }
    const exams = await ExamCenter.find({ classe: classe._id })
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
      return res.status(400).json({ error: 'You are not allowed for this action' });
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

    const ExamCenter = await ExamCenter.create(
      {
        classe:classId,
        subject:data.subjectId,
        creator:data.user._id,
        examType:examenType,
        date:data.date

      }
    )

    if(examenType == 'quiz'){
       ExamCenter.quiz = data.quizId
    }
    if(examenType == 'file'){
      ExamCenter.file = req.file.filename;
   }
    const savedExamen= await ExamCenter.save();

    return res.status(200).send(savedExamen);
  }
  catch(err){
    return res.status(500).send("internal Server Error")
  }
}



