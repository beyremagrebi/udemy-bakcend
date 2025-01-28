const parseDate = require('../../../utils/date/handleFormat');
const { moveFile, removeFile } = require('../../../utils/fileManager');
const ClasseCenter = require('../../models/Classe');
const AssignmentCenter = require('../../models/assignments/assignment')
const mongoose = require('mongoose');
const path = require('path');

exports.getAllAssignmentByClass = async (req, res) => {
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
    let query = AssignmentCenter.find({ classe: classe._id })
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
            path: 'response_assignment',
            match: { student: req.user._id },
            select: '-__v',
          });
        }
    
        const assignments = await query;

    return res.status(200).send(assignments);
  }
  catch (err) {
    return res.status(500).send("internal Server Error")
  }
}
exports.addNewAssignmentsToClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { assignmentType } = req.query;
    const data = req.body;

    if (req.user.role !== 'instructor') {
      return res.status(400).json({ error: 'You are not allowed For this action' });
    }

    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }

    if (!['quiz', 'file'].includes(assignmentType)) {
      return res.status(400).json({ error: 'Invalid assignmentType. Must be "quiz" or "file".' });
    }

    if (!data.subjectId || !req.user._id) {
      return res.status(400).json({ error: 'Missing required fields: subjectId and creatorId.' });
    }

    if (!data.date) {
      return res.status(400).json({ error: 'Date is required.' });
    }

    const assignmentDate = parseDate(data.date);

    if (!assignmentDate) {
      return res.status(400).json({ error: 'Invalid date format. Please provide a valid date.' });
    }

    if (assignmentDate <= new Date()) {
      return res.status(400).json({ error: 'The date must be in the future.' });
    }

    const isoDate = assignmentDate.toISOString();

    const newAssignment = new AssignmentCenter({
      classe: classId,
      title: data.title,
      description: data.description,
      subject: data.subjectId,
      creator: req.user._id,
      assignmentType: assignmentType,
      date: isoDate,
    });

    if (assignmentType === 'quiz') {
      newAssignment.quiz = data.quizId;
    }

    if (assignmentType === 'file') {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const assignmentFolder = path.join('assignment');

      newAssignment.assignmentMaterials = [];
      for (const file of req.files) {
        const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
        await moveFile(sourcePath, assignmentFolder, req.user, file.filename);

        newAssignment.assignmentMaterials.push({
          displayName: file.originalname,
          fileName: file.filename,
        });
      }
    }

    const savedAssignment = await newAssignment.save();
    return res.status(200).send(savedAssignment);

  } catch (err) {
    console.error('Error while adding new assignment:', err);
    return res.status(500).send('Internal Server Error', err.message);
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await AssignmentCenter.findById(req.params.assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: 'assignment not found' });
    }
    const assignmentFolder = path.join('assignment');

    assignment.assignmentMaterials.forEach(async (assignmentFile) => {
      await removeFile(assignmentFolder, assignmentFile.fileName, req.user)
    });

    if (req.user._id !== assignment.creator.toString() && req.user.role !== 'company-admin' && req.user.role !== 'utilisateur') {
      return res.status(403).json({ error: 'You do not have permission to delete this assignment' });
    }

    await assignment.deleteOne({ _id: assignment._id });


    return res.status(200).json({ message: 'assignment deleted successfully' });

  } catch (err) {
    console.error('Error while deleting assignment:', err);
    return res.status(500).send('Internal Server Error');
  }
};


exports.updateAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { assignmentType } = req.query;
    const data = req.body;

    if (req.user.role !== 'instructor') {
      return res.status(400).json({ error: 'You are not allowed For this action' });
    }

    if (!['quiz', 'file'].includes(assignmentType)) {
      return res.status(400).json({ error: 'Invalid assignmentType. Must be "quiz" or "file".' });
    }

    if (!data.date) {
      return res.status(400).json({ error: 'Date is required.' });
    }

    const assignmentDate = parseDate(data.date);

    if (!assignmentDate) {
      return res.status(400).json({ error: 'Invalid date format. Please provide a valid date.' });
    }

    if (assignmentDate <= new Date()) {
      return res.status(400).json({ error: 'The date must be in the future.' });
    }

    const existingAsignment = await AssignmentCenter.findById(assignmentId);

    if (existingAsignment) {
      existingAsignment.title = data.title;
      existingAsignment.description = data.description;
      existingAsignment.date = assignmentDate.toISOString();
      existingAsignment.assignmentType = assignmentType;

      if (assignmentType === 'quiz') {
        existingAsignment.quiz = data.quizId;
      }

      if (assignmentType === 'file') {

        if (!req.files || req.files.length === 0) {
          return res.status(400).json({ error: 'No files uploaded' });
        }
        const assignmentFolder = path.join('assignment');

        existingAsignment.assignmentMaterials.forEach(async (assignmentFile) => {
          await removeFile(assignmentFolder, assignmentFile.fileName, req.user)
        });
        existingAsignment.assignmentMaterials = [];
        for (const file of req.files) {
          const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
          await moveFile(sourcePath, assignmentFolder, req.user, file.filename);

          existingAsignment.assignmentMaterials.push({
            displayName: file.originalname,
            fileName: file.filename,
          });
        }
      }

      const updatedAssignment = await existingAsignment.save();
      return res.status(200).send(updatedAssignment);

    }
    return res.status(404).send("assignment not found");

  } catch (err) {
    console.error('Error while adding new assignment:', err);
    return res.status(500).send('Internal Server Error', err.message);
  }
}
