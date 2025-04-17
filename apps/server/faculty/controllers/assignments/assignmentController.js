const parseDate = require('../../../utils/date/handleFormat');
const ClasseFaculty = require('../../models/Classe');
const AssignmentFaculty = require('../../models/assignments/assignment')
const mongoose = require('mongoose');
const { moveFile, removeFile } = require('../../../utils/fileManager');
const path = require('path');
const User = require('../../../global/models/User');
const Notification = require('../../../global/models/Notification');
const { sendNotif } = require('../../../global/controllers/notifController');
exports.getAllAssignmentByClass = async (req, res) => {
  try {
    const { classId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return res.status(400).json({ error: 'Invalid class ID format' });
    }
    const classe = await ClasseFaculty.findById(classId);
    if (!classe) {
      return res.status(404).json({
        message: 'Undefined class',
        status: 404,
      });
    }

    let query = AssignmentFaculty.find({ classe: classe._id })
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
  } catch (err) {
    console.error('Error fetching assignments:', err);
    return res.status(500).send('Internal Server Error');
  }
};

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

    const newassignment = new AssignmentFaculty({
      classe: classId,
      title: data.title,
      description: data.description,
      subject: data.subjectId,
      creator: req.user._id,
      assignmentType: assignmentType,
      date: isoDate,
    });

    if (assignmentType === 'quiz') {
      newassignment.quiz = data.quizId;
    }

    if (assignmentType === 'file') {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const assignmentFolder = path.join('assignment');

      newassignment.assignmentMaterials = [];
      for (const file of req.files) {
        const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
        await moveFile(sourcePath, assignmentFolder, req.user, file.filename);

        newassignment.assignmentMaterials.push({
          displayName: file.originalname,
          fileName: file.filename,
        });
      }
    }

    const savedassignment = await newassignment.save();
    const students = await User.find({
      classe: classId,
      role: "student",
    });

    if (Array.isArray(students) && students.length > 0) {
      students.forEach(async (student) => {
        const token = student.fcmToken;

        if (token) {
          const message = {
            text: `A new assignment titled "${data.title}" for the subject ${data.subjectId} has been assigned to your class.`,
            description: `Dear ${student.firstName}, a new assignment has been posted. Please check it on your dashboard.`,
            roomId: savedassignment._id, 
          };

          try {
            const newNotif = new Notification(
              {
                userId: student._id,
                fromUser: req.user._id,
                title: `New Assignment: ${data.title}`,
                body: message.text,
                screen: savedassignment._id,
                image: req.user.imageUrl,
                type: 'Assignment',
              }
            );
            await newNotif.save();
            sendNotif(
              `${req.user.firstName} ${req.user.lastName}`,
              message.text,
              process.env.STUDIFFY_CHANNEL_ID,
              token,
              `${req.user.imageUrl}`,
              savedassignment._id
            );
          } catch (err) {
            console.log("Error saving notification:", err);
          }
        } else {
          console.log(`No FCM token found for student with ID: ${student._id}`);
        }
      });
    } else {
      console.log("No students found to send notifications to.");
    }

    return res.status(200).send(savedassignment);

  } catch (err) {
    console.error('Error while adding new assignment:', err);
    return res.status(500).send('Internal Server Error', err.message);
  }
};


exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await AssignmentFaculty.findById(req.params.assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: 'assignment not found' });
    }
    const assignmentFolder = path.join('assignment');

    assignment.assignmentMaterials.forEach(async (assignmentFile) => {
      await removeFile(assignmentFolder, assignmentFile.fileName, req.user)
    });

    if (req.user._id !== assignment.creator.toString() && req.user.role !== 'admin') {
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

    const existingAssignment = await AssignmentFaculty.findById(assignmentId);

    if (existingAssignment) {
      existingAssignment.title = data.title;
      existingAssignment.description = data.description;
      existingAssignment.date = assignmentDate.toISOString();
      existingAssignment.assignmentType = assignmentType;

      if (assignmentType === 'quiz') {
        existingAssignment.quiz = data.quizId;
      }

      if (assignmentType === 'file') {

        if (!req.files || req.files.length === 0) {
          return res.status(400).json({ error: 'No files uploaded' });
        }
        const assignmentFolder = path.join('assignment');

        existingAssignment.assignmentMaterials.forEach(async (assignmentFile) => {
          await removeFile(assignmentFolder, assignmentFile.fileName, req.user)
        });
        existingAssignment.assignmentMaterials = [];
        for (const file of req.files) {
          const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
          await moveFile(sourcePath, assignmentFolder, req.user, file.filename);

          existingAssignment.assignmentMaterials.push({
            displayName: file.originalname,
            fileName: file.filename,
          });
        }
      }

      const updatedAssignment= await existingAssignment.save();
      return res.status(200).send(updatedAssignment);

    }
    return res.status(404).send("assignment not found");

  } catch (err) {
    console.error('Error while updating Assignment:', err);
    return res.status(500).send('Internal Server Error', err.message);
  }
}





