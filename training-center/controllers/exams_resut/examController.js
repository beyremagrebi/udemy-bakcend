const parseDate = require('../../../utils/date/handleFormat');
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


exports.addNewExamToClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { examenType } = req.query;
    const data = req.body;

    if (req.user.role !== 'instructor') {
      return res.status(400).json({ error: 'You are not allowed for this action' });
    }
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }

    if (!['quiz', 'file'].includes(examenType)) {
      return res.status(400).json({ error: 'Invalid examenType. Must be "quiz" or "file".' });
    }
    if (!data.subjectId || !req.user._id) {
      return res.status(400).json({ error: 'Missing required fields: subjectId and creatorId.' });
    }

    if (!data.date) {
      return res.status(400).json({ error: 'Date is required.' });
    }

    const examDate = parseDate(data.date);
    if (!examDate) {
      return res.status(400).json({ error: 'Invalid date format. Please provide a valid date.' });
    }

    if (examDate <= new Date()) {
      return res.status(400).json({ error: 'The date must be in the future.' });
    }
    const examCenter = await ExamCenter.create({
      title:data.title,
      description:data.description,
      classe: classId,
      subject: data.subjectId,
      creator: req.user._id,
      examType: examenType,
      date: examDate.toISOString(),
    });

    if (examenType === 'quiz') {
      examCenter.quiz = data.quizId;
    }

    if (examenType === 'file') {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }
    
      const fileNames = req.files.map(file => file.originalname || file.filename || file.displayName);
    
      examCenter.files = fileNames;
    }
    
    await examCenter.save();

    return res.status(200).json(examCenter);

  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal Server Error");
  }
};





