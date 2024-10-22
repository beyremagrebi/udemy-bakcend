const Attendance = require ("../../../models/timetable/AttendanceInstructor")

exports.createAttendance = async (req, res) => {
  try {
    const { data } = req.body;

    const newAttendance = new Attendance({
     data
    });

    await newAttendance.save();

    return res.status(201).json({
      message: 'Attendance created successfully',
      attendance: newAttendance
    });
  } catch (error) {
    console.error('Error creating attendance:', error);
    return res.status(500).json({
      message: 'Error creating attendance',
      error: error.message
    });
  }
};


exports.updateAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { presence } = req.body; 


    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({
        message: 'Attendance record not found'
      });
    }


    const newStatus = {
      presence: presence || 'Neutre', 
      exactTime: Date.now() 
    };

    attendance.status.push(newStatus);

    await attendance.save();

    return res.status(200).json({
      message: 'Attendance updated successfully',
      attendance
    });
  } catch (error) {
    console.error('Error updating attendance:', error);
    return res.status(500).json({
      message: 'Error updating attendance',
      error: error.message
    });
  }
};
