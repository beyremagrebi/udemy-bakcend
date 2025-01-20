const parseDate = require('../../../utils/date/handleFormat');
const { moveFile, removeFile } = require('../../../utils/fileManager');
const ClasseCenter = require('../../models/Classe');
const ExamCenter = require('../../models/exam_result/Exam')
const mongoose = require('mongoose');
const path = require('path');

exports.getAllExamsByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }

    const classe = await ClasseCenter.findById(classId);
    if (!classe) {
      return res.status(400).json({
        message: "Undefined class",
        Status: 404
      })
    }
    let query = ExamFaculty.find({ classe: classe._id })
          .populate({
            path: 'subject',
            select: 'name',
          })
          .populate({
            path: 'creator',
            select: 'firstName lastName',
          })
          .populate({
            path: 'classe',
            select: 'name',
          })
          .populate({
            path: 'quiz',
            populate: [
              { path: 'instructor', select: 'firstName lastName' },
              { path: 'subject', select: 'name' },
            ],
          });
    
        if (req.user.role === 'student') {
          query = query.populate({
            path: 'response_exam',
            match: { student: req.user._id },
            select: '-__v',
          });
        }
    
        const exams = await query;

    return res.status(200).send(exams);
  }
  catch (err) {
    return res.status(500).send("internal Server Error")
  }
}
exports.addNewExamToClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { examenType } = req.query;
    const data = req.body;

    if (req.user.role !== 'instructor') {
      return res.status(400).json({ error: 'You are not allowed For this action' });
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

    const isoDate = examDate.toISOString();

    const newExam = new ExamCenter({
      classe: classId,
      title: data.title,
      description: data.description,
      subject: data.subjectId,
      creator: req.user._id,
      examType: examenType,
      date: isoDate,
    });

    if (examenType === 'quiz') {
      newExam.quiz = data.quizId;
    }

    if (examenType === 'file') {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const examFolder = path.join('exam');

      newExam.examMaterials = [];
      for (const file of req.files) {
        const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
        await moveFile(sourcePath, examFolder, req.user, file.filename);

        newExam.examMaterials.push({
          displayName: file.originalname,
          fileName: file.filename,
        });
      }
    }

    const savedExamen = await newExam.save();
    return res.status(200).send(savedExamen);

  } catch (err) {
    console.error('Error while adding new exam:', err);
    return res.status(500).send('Internal Server Error', err.message);
  }
};

exports.deleteExam = async (req, res) => {
  try {
    const exam = await ExamCenter.findById(req.params.examenId);
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    const examFolder = path.join('exam');

    exam.examMaterials.forEach(async (examFile) => {
      await removeFile(examFolder, examFile.fileName, req.user)
    });

    if (req.user._id !== exam.creator.toString() && req.user.role !== 'company-admin' && req.user.role !== 'utilisateur') {
      return res.status(403).json({ error: 'You do not have permission to delete this exam' });
    }

    await exam.deleteOne({ _id: exam._id });


    return res.status(200).json({ message: 'Exam deleted successfully' });

  } catch (err) {
    console.error('Error while deleting exam:', err);
    return res.status(500).send('Internal Server Error');
  }
};


exports.updateExam = async (req, res) => {
  try {
    const { examenId } = req.params;
    const { examenType } = req.query;
    const data = req.body;

    if (req.user.role !== 'instructor') {
      return res.status(400).json({ error: 'You are not allowed For this action' });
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

    const existingExam = await ExamCenter.findById(examenId);

    if (existingExam) {
      existingExam.title = data.title;
      existingExam.description = data.description;
      existingExam.date = examDate.toISOString();
      existingExam.examType = examenType;

      if (examenType === 'quiz') {
        existingExam.quiz = data.quizId;
      }

      if (examenType === 'file') {

        if (!req.files || req.files.length === 0) {
          return res.status(400).json({ error: 'No files uploaded' });
        }
        const examFolder = path.join('exam');

        existingExam.examMaterials.forEach(async (examFile) => {
          await removeFile(examFolder, examFile.fileName, req.user)
        });
        existingExam.examMaterials = [];
        for (const file of req.files) {
          const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
          await moveFile(sourcePath, examFolder, req.user, file.filename);

          existingExam.examMaterials.push({
            displayName: file.originalname,
            fileName: file.filename,
          });
        }
      }

      const updatedExamen = await existingExam.save();
      return res.status(200).send(updatedExamen);

    }
    return res.status(404).send("exam not found");

  } catch (err) {
    console.error('Error while adding new exam:', err);
    return res.status(500).send('Internal Server Error', err.message);
  }
}
