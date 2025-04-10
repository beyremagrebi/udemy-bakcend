const AssignmentResultFaculty = require('../../models/assignments/assignment_result') 
const AssignmentResponseFaculty = require('../../models/assignments/assignment_response') 
const mongoose = require('mongoose');
const { sendNotif } = require('../../../global/controllers/notifController');
const Notification = require('../../../global/models/Notification');
exports.addResultForAssignment = async (req, res) => {
  try {
    const { responseId } = req.params;
    const { note, feedBack, instructorId } = req.body;

    // Validate responseId and instructorId format
    if (!mongoose.Types.ObjectId.isValid(responseId)) {
      return res.status(400).json({ error: 'Invalid assignment response ID format' });
    }
    if (!mongoose.Types.ObjectId.isValid(instructorId)) {
      return res.status(400).json({ error: 'Invalid Instructor ID format' });
    }

    // Fetch assignment response and populate student
    const assignmentResponse = await AssignmentResponseFaculty.findById(responseId).populate('student');
    if (!assignmentResponse) {
      return res.status(404).json({ error: 'Assignment response not found' });
    }

    let result;

    if (assignmentResponse.result) {
      result = await AssignmentResultFaculty.findByIdAndUpdate(
        assignmentResponse.result,
        {
          instructor: instructorId,
          note: note,
          feedback: feedBack,
        },
        { new: true }
      );
    } else {

      result = await AssignmentResultFaculty.create({
        response: assignmentResponse._id,
        student: assignmentResponse.student._id,
        instructor: instructorId,
        note: note,
        feedback: feedBack,
      });


      assignmentResponse.result = result._id;
      await assignmentResponse.save();
    }

    const newNotif = new Notification({
      userId: assignmentResponse.student._id,
      fromUser: req.user._id,
      title: `Your assignment has been graded`,
      body: `Your assignment has been graded with a score of ${note}/20. ${feedBack}`,
      screen: result._id,
      image: req.user.imageUrl,
      type: 'Lesson',
    });


    await newNotif.save();

    sendNotif(
      `${req.user.firstName} ${req.user.lastName}`,
      `Votre devoir a été corrigé avec une note de ${note}/20.`,
      process.env.STUDIFFY_CHANNEL_ID,
      assignmentResponse.student.fcmToken,
      `${req.user.imageUrl}`,
      result._id
    );

    // Respond with the result
    res.status(200).send(result);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).send(err);
  }
};



exports.getResultsByStudent = async (req,res) =>{
  try{
     const {studentId} = req.params;
     const result = await AssignmentResultFaculty.find({ student: studentId })
     .populate({
       path: 'response',
       select:'assignment',
       populate: {
         path: 'assignment',
         model: 'assignmentFaculty',
         select:'subject assignmentType',
         populate:{
          path:'subject',
          model: 'SubjectFaculty',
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
