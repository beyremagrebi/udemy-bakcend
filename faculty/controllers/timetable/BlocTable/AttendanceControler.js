const Attendance = require('../../models/Attendance');
const Session = require('../../faculty/models/timetable/Session');

exports.initializeAttendanceForDay = async (req, res) => {
  try {
    const { date } = req.body; 
    const sessions = await Session.find()
      .populate('room')
      .populate('instructor')
      .populate('class')
      .populate('subject');
    
    for (const session of sessions) {
      const salle = session.room;
      const bloc = salle.bloc;
      const instructor = session.instructor;

      if (!bloc || !instructor) continue; 

      const existingAttendance = await Attendance.findOne({
        date: date, // Ensure the date is correct
        session: session._id,
        instructor: instructor._id,
        bloc: bloc._id,
        salle: salle._id
      });

      if (!existingAttendance) {
     
        const newAttendance = new Attendance({
          date: date,
          instructor: instructor._id,
          session: session._id,
          bloc: bloc._id,
          salle: salle._id,
          status: 'Neutre' 
        });

        await newAttendance.save();
      }
    }

    return res.status(200).json({ message: 'Attendance initialized for the day.' });
  } catch (error) {
    console.error("Error initializing attendance:", error);
    return res.status(500).json({
      message: "Error initializing attendance",
      error: error.message
    });
  }
};

exports.updateAttendanceStatus = async (req, res) => {
    try {
      const { attendanceId, status } = req.body;
  
      if (!['Present', 'Absent', 'Neutre'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }
  
      const attendance = await Attendance.findById(attendanceId);
      if (!attendance) {
        return res.status(404).json({ message: 'Attendance record not found.' });
      }
  
      attendance.status = status;
      await attendance.save();
  
      return res.status(200).json({ message: 'Attendance status updated successfully.' });
    } catch (error) {
      console.error("Error updating attendance:", error);
      return res.status(500).json({
        message: "Error updating attendance",
        error: error.message
      });
    }
  };
  exports.getAttendanceForDay = async (req, res) => {
    try {
      const { date } = req.body;
  
      const attendanceRecords = await Attendance.find({ date: date })
        .populate('instructor', 'firstName lastName')
        .populate('session', 'name')
        .populate('bloc', 'name')
        .populate('salle', 'name');
  
      return res.status(200).json(attendanceRecords);
    } catch (error) {
      console.error("Error fetching attendance records:", error);
      return res.status(500).json({
        message: "Error fetching attendance records",
        error: error.message
      });
    }
  };
    