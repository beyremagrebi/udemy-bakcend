const ExamFaculty = require('../../models/exam_result/Exam')
const mongoose=require('mongoose');
const ResponseExamFaculty = require('../../models/exam_result/responseExam');
const { moveFile, removeFile } = require('../../../utils/fileManager');
const path = require('path');

exports.addResponseExams = async (req, res) => {
  try {
    const { examenId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(examenId)) {
      return res.status(400).json({ error: 'Invalid Exam ID format' });
    }

    const examen = await ExamFaculty.findById(examenId);
    if (!examen) {
      return res.status(404).json({ error: 'Examen not found' });
    }
    const currentDate = new Date();
    const examDate = new Date(examen.date);

    if (examDate <= currentDate) {
      return res.status(400).json({ error: 'The exam deadline has passed. No more submissions allowed.' });
    }

    let existingResponse = await ResponseExamFaculty.findOne({
      student: req.user._id,
      exam: examenId,
    });

    const responseFolder = path.join('response', examenId.toString());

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
      await ExamFaculty.findByIdAndUpdate(examenId, {
        $addToSet: { response_exam: updatedResponse._id },
      });
      return res.status(200).json(updatedResponse);
    }

    const responseExamFaculty = new ResponseExamFaculty({
      student: req.user._id,
      exam: examenId,
      date:currentDate
    });

    responseExamFaculty.responseMaterials = [];
    for (const file of req.files) {
      const sourcePath = path.join(process.env.UPLOADS_FOLDER, file.filename);
      await moveFile(sourcePath, responseFolder, req.user, file.filename);
      responseExamFaculty.responseMaterials.push({
        displayName: file.originalname,
        fileName: file.filename,
      });
    }

    const savedResponse = await responseExamFaculty.save();
    await ExamFaculty.findByIdAndUpdate(examenId, {
      $addToSet: { response_exam: savedResponse._id },
    });
    res.status(200).json(savedResponse);

  } catch (err) {
    console.error('Error while adding/updating response exams:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
};



exports.getResponseExam = async (req,res) =>{
  try{
    const responseExam = await ResponseExamFaculty.findOne({student:req.user._id , exam:req.params.examenId});
    if(!responseExam){
      return res.status(200).send({})
    }

    return res.status(200).send(responseExam);
  }
  catch(err){
    res.status(500).send(err);
  }
}
exports.getAllResponseByExam = async (req, res) => {
  try {
    const { examenId } = req.params;
    const responseExamFaculty = await ResponseExamFaculty.find({ exam: examenId })
      .populate('exam');

    if (!ResponseExamFaculty || ResponseExamFaculty.length === 0) {
      return res.status(200).send([]);
    }
    return res.status(200).send(responseExamFaculty);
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

    const response = await ResponseExamFaculty.findById(responseId);
    if (!response) {
      return res.status(404).json({ error: 'Response not found' });
    }

    if (req.user._id !== response.student.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to delete this response' });
    }

    const responseFolder = path.join('response', response.exam.toString());
    response.responseMaterials.forEach(async (file) => {
      await removeFile(responseFolder, file.fileName, req.user);
    });

        await ExamFaculty.findByIdAndUpdate(response.exam, {
          $pull: { response_exam: response._id },
        });
    await response.deleteOne({_id:response._id});

    return res.status(200).json({ message: 'Response deleted successfully' });

  } catch (err) {
    console.error('Error while deleting response:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
};
