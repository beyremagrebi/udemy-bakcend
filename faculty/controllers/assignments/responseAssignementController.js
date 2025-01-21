const AssignmentFaculty = require('../../models/assignments/assignment')
const mongoose=require('mongoose');
const ResponseAssigmentFaculty = require('../../models/assignments/assignment_response');
const { moveFile, removeFile } = require('../../../utils/fileManager');
const path = require('path');

exports.addResponseAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(400).json({ error: 'Invalid assignment ID format' });
    }

    const assignment = await AssignmentFaculty.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: 'assignment not found' });
    }
    const currentDate = new Date();
    const assignmentDate = new Date(assignment.date);

    if (assignmentDate <= currentDate) {
      return res.status(400).json({ error: 'The assignment deadline has passed. No more submissions allowed.' });
    }

    let existingResponse = await ResponseAssigmentFaculty.findOne({
      student: req.user._id,
      assignment: assignmentId,
    });

    const responseFolder = path.join('assignment-response', assignmentId.toString());

    if (existingResponse) {
      existingResponse.responseMaterials.forEach(async(responseFile) => {
        await removeFile(responseFolder,responseFile.fileName,req.user)
      });
      existingResponse.responseMaterials = [];
      for (const file of req.files) {
        const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
        
        await moveFile(sourcePath, responseFolder, req.user, file.filename);
        existingResponse.responseMaterials.push({
          displayName: file.originalname,
          fileName: file.filename,
        });
      }

      const updatedResponse = await existingResponse.save();
      await AssignmentFaculty.findByIdAndUpdate(assignmentId, {
        $addToSet: { response_assignment: updatedResponse._id },
      });
      return res.status(200).json(updatedResponse);
    }

    const responseAssigmentFaculty = new ResponseAssigmentFaculty({
      student: req.user._id,
      assignment: assignmentId,
      date:currentDate
    });

    responseAssigmentFaculty.responseMaterials = [];
    for (const file of req.files) {
      const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
      await moveFile(sourcePath, responseFolder, req.user, file.filename);
      responseAssigmentFaculty.responseMaterials.push({
        displayName: file.originalname,
        fileName: file.filename,
      });
    }

    const savedResponse = await responseAssigmentFaculty.save();
    await AssignmentFaculty.findByIdAndUpdate(assignmentId, {
      $addToSet: { response_assignment: savedResponse._id },
    });
    res.status(200).json(savedResponse);

  } catch (err) {
    console.error('Error while adding/updating assignment response:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
};

exports.getResponseAssignment = async (req,res) =>{
  try{
    const responseAssignment = await ResponseAssigmentFaculty.findOne({student:req.user._id , assignment:req.params.assignmentId});
    if(!responseAssignment){
      return res.status(200).send({})
    }

    return res.status(200).send(responseAssignment);
  }
  catch(err){
    res.status(500).send(err);
  }
}

exports.getAllResponseByassignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const responseAssigmentFaculty = await ResponseAssigmentFaculty.find({ assignment: assignmentId })
      .populate('assignment')
      .populate('result');

    if (!responseAssigmentFaculty || responseAssigmentFaculty.length === 0) {
      return res.status(200).send([]);
    }
    return res.status(200).send(responseAssigmentFaculty);
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal Server Error");
  }
};


exports.deleteResponse = async (req, res) => {
  try {
    const responseId = req.params.responseId;

    if (!mongoose.Types.ObjectId.isValid(responseId)) {
      return res.status(400).json({ error: 'Invalid response ID format' });
    }

    const response = await ResponseAssigmentFaculty.findById(responseId);
    if (!response) {
      return res.status(404).json({ error: 'Response not found' });
    }

    if (req.user._id !== response.student.toString() && req.user.role !== 'company-admin' && req.user.role !== 'collaborateur') {
      return res.status(403).json({ error: 'You do not have permission to delete this response' });
    }

    const responseFolder = path.join('assignment-response', response.assignment.toString());
    response.responseMaterials.forEach(async (file) => {
      await removeFile(responseFolder, file.fileName, req.user);
    });

        await AssignmentFaculty.findByIdAndUpdate(response.assignment, {
          $pull: { response_assignment: response._id },
        });
    await response.deleteOne({_id:response._id});

    return res.status(200).json({ message: 'Response deleted successfully' });

  } catch (err) {
    console.error('Error while deleting response:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
};
