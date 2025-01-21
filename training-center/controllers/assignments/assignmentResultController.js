const AssignmentResultCenter = require('../../models/assignments/assignment_result') 
const AssignmentResponseCenter = require('../../models/assignments/assignments_response') 
const mongoose = require('mongoose');
exports.addResultForAssignment = async (req,res)=>{
  try{
      const {responseId} = req.params;
      const {note,feedBack,instructorId} = req.body;


    if (!mongoose.Types.ObjectId.isValid(responseId)) {
      return res.status(400).json({ error: 'Invalid assignment response  ID format' });
    }

    if (!mongoose.Types.ObjectId.isValid(instructorId)) {
      return res.status(400).json({ error: 'Invalid Instuctor ID format' });
    }
    
      const assignmentResponse = await AssignmentResponseCenter.findById(responseId);

      const result = await AssignmentResultCenter.create({
        response:assignmentResponse._id,
        student : assignmentResponse.student,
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
     const result = await AssignmentResultCenter.find({ student: studentId })
     .populate({
       path: 'response',
       select:'assignment',
       populate: {
         path: 'assignment',
         model: 'assignmentCenter',
         select:'subject assignmentType',
         populate:{
          path:'subject',
          model: 'SubjectCenter',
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
