const Attendance = require ("../../../models/timetable/AttendanceInstructor")
const AttendanceEtudiant = require ("../../../models/Attendance")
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
    const { status } = req.body; 


    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({
        message: 'Attendance record not found'
      });
    }


    const newStatus = {
      presence: status.presence, 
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
exports.updateAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { status } = req.body; 


    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({
        message: 'Attendance record not found'
      });
    }


    const newStatus = {
      presence: status.presence, 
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



exports.updateInstructorAttendance = async (req, res) => {
  try {
    const { instructorId, classeId, startDate, endDate } = req.body;

 
    const studentAttendance = await AttendanceFaculty.findOne({
      classeId: classeId,
      startDate: startDate,
      endDate: endDate,
      "students.presence": "present",  
    });

  
    if (studentAttendance) {
     
      const instructorAttendance = await AttendanceInstructor.findOne({
        instructor: instructorId,
        classeId: classeId,
        startDate: startDate,
        endDate: endDate,
      });

      if (!instructorAttendance) {
        return res.status(404).json({ message: "Instructor attendance record not found" });
      }

      instructorAttendance.status.push({
        presence: "Present",
        exactTime: Date.now(),
      });

      await instructorAttendance.save();

      return res.status(200).json({
        message: "Instructor marked as present based on student attendance",
        instructorAttendance,
      });
    } else {
      return res.status(200).json({
        message: "No student marked present, instructor remains unmarked",
      });
    }
  } catch (error) {
    console.error("Error updating instructor attendance:", error);
    return res.status(500).json({
      message: "Error updating instructor attendance",
      error: error.message,
    });
  }
};