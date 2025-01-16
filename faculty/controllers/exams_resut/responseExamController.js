const ExamFaculty = require('../../models/exam_result/Exam')
const mongoose=require('mongoose');
const ResponseExamFaculty = require('../../models/exam_result/responseExam');

exports.addResponseExams = async (req, res) => {
  try {
    const { examenId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(examenId)) {
      return res.status(400).json({ error: 'Invalid Exam ID format' });
    }
    
    // Check if exam exists
    const examen = await ExamFaculty.findById(examenId);
    if (!examen) {
      return res.status(404).send('Examen not found');
    }

    // Check if a response already exists for the student and exam
    let existingResponse = await ResponseExamFaculty.findOne({
      student: req.user._id,
      exam: examenId
    });

    if (existingResponse) {
      // If a response already exists, update it with the new file
      existingResponse.file = req.file.filename;
      
      // Save the updated response
      const updatedResponse = await existingResponse.save();
      return res.status(200).send(updatedResponse);
    }

    // If no existing response, create a new one
    const responseExamFaculty = new ResponseExamFaculty({
      student: req.user._id,
      exam: examenId,
      file: req.file.filename
    });

    // Save the new response
    const savedResponse = await responseExamFaculty.save();
    res.status(200).send(savedResponse);
    
  } catch (err) {
    res.status(500).send(err);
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

  }
}
