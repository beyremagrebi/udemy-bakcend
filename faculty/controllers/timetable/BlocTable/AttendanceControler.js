const Attendance = require ("../../../models/timetable/AttendanceInstructor")
const AttendanceEtudiant = require ("../../../models/Attendance")
const moment = require('moment');
const Session = require("../../../models/timetable/Session");
const DayEnum = require("../../../../enums/DayEnum");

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
      exactTime: status.exactTime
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

exports.updateValidate = async (req, res) => {
  const { attendanceId, statusIndex } = req.params; 
  const { validate } = req.body;

  try {
      const result = await Attendance.findOneAndUpdate(
          { _id: attendanceId },
          { $set: { [`status.${statusIndex}.validate`]: validate } }, 
          { new: true, runValidators: true } 
      );

 
      return res.status(200).json({ success: true, message: 'Validation status updated successfully', data: result });
  } catch (error) {
      return res.status(500).json({ success: false, message: 'Error updating validation status', error });
  }
};


exports.getAllAttendancebyBloc = async (req, res) => {
  try {
      const { date, startTimeRange, endTimeRange,mainPlaning } = req.query; 
      const { blocId } = req.params; // Get blocId from route parameters

      // Parse the input date and times
      const inputDate = moment(date, 'DD/MM/YYYY').startOf('day');
      const startTimeFilter = moment(startTimeRange, 'HH:mm');
      const endTimeFilter = moment(endTimeRange, 'HH:mm');

      // Find attendance records and populate related fields
      const attendances = await Attendance.find({ mainPlaning:mainPlaning, bloc: blocId ,
             
       })
          .populate({
              path: 'session', 
              populate: [
                  { path: 'subject' },
                  { path: 'instructor' },
                  { path: 'class' }
              ]
          })
          .populate('bloc')
          .populate('salle');

     
      const inputDayOfWeek = inputDate.format('dddd'); // Get day name (e.g., 'Monday', 'Tuesday', etc.)

      // Filter attendances by exact times and ensure session exists
      const filteredAttendances = attendances.filter(attendance => {
          const session = attendance.session;
          if (!session) return false; // Skip if session is null

          const sessionStartTime = moment(session.startTime, 'HH:mm');
          const sessionEndTime = moment(session.endTime, 'HH:mm');

          // Check if start time and end time match exactly and if the day matches
          const isStartTimeEqual = sessionStartTime.isSame(startTimeFilter, 'minute');
          const isEndTimeEqual = sessionEndTime.isSame(endTimeFilter, 'minute');
          const isDayEqual = session.day === inputDayOfWeek; // Assuming `session.day` is stored as a string like 'Wednesday'

          return (isStartTimeEqual || isEndTimeEqual) && isDayEqual;
      });
      
      // Map final attendance results
      const finalAttendance = filteredAttendances.map(attendance => ({
          attendanceId: attendance._id,
          sessionId: attendance.session?._id || null, // Use optional chaining to safely access session properties
          blocName: attendance.bloc?.name || 'Unknown Bloc',
          salleName: attendance.salle?.name || 'Unknown Salle',
          status: attendance.status.filter((statu) => {
            console.log(moment(date,'DD/MM/YYYY').format("DD/MM/YYYY"),"statut",moment(statu.exactTime, 'DD/MM/YYYY').format("DD/MM/YYYY"));
            if(moment(date,'DD/MM/YYYY').format("DD/MM/YYYY") === moment(statu.exactTime, 'DD/MM/YYYY').format("DD/MM/YYYY")) return true;
          }),
          sessionDetails: attendance.session ? {
              startTime: attendance.session.startTime,
              endTime: attendance.session.endTime,
              day: attendance.session.day,
              subjectName: attendance.session.subject?.name || 'Unknown Subject',
              instructorName: attendance.session.instructor
                  ? `${attendance.session.instructor.firstName} ${attendance.session.instructor.lastName}`
                  : 'Unknown Instructor',
              className: attendance.session.class?.name || 'Unknown Class'
          } : null
      }));

      console.log("finalAttendance", finalAttendance);
      return res.status(200).json(finalAttendance); // Return the filtered results
  } catch (error) {
      console.error('Error fetching attendances:', error);
      return res.status(500).json({
          message: 'Error fetching attendances',
          error: error.message
      });
  }
};

exports.updateAttendanceSpecificStatus = async (req, res) => {
  try {
    const { attendanceId, statusId } = req.params; 
    const { presence, validate, exactTime } = req.body; 

    // Find the attendance record by its ID
    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({
        message: 'Attendance record not found'
      });
    }

    // Find the specific status by statusId
    const status = attendance.status.id(statusId);

    // const status = attendance.status.find(s => s._id.toString() === statusId);
    
    if (!status) {
      return res.status(404).json({
        message: 'Status not found'
      });
    }

    if (presence) status.presence = presence;
    if (validate) status.validate = validate;

    status.exactTime = exactTime; 

  
    await attendance.save();

    return res.status(200).json({
      message: 'Attendance status updated successfully',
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





exports.getInstructorSessions = async (req, res) => {
  try {
    const { mainPlaning, classeId, instructorId, date } = req.query;
    
    console.log("Date received:", date);
    
    // Ensure date is valid
    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    // Convert date to the exact day of the week (Monday, Tuesday, etc.)
    const dayOfWeek = moment(date).format('dddd');
    console.log("Computed Day of Week:", dayOfWeek);

    // Ensure that dayOfWeek matches the enum format
    if (!Object.values(DayEnum).includes(dayOfWeek)) {
      return res.status(400).json({ message: "Invalid day of the week" });
    }

    // Find attendance records based on mainPlaning
    const attendanceRecords = await Attendance.find({ mainPlaning }).populate('session', '_id instructor day');

    // Filter attendance records for the specific instructor and matching day
    const validSessions = attendanceRecords.filter((record) => {
      return (
        record.session &&
        record.session.instructor.toString() === instructorId &&
        record.session.day === dayOfWeek // Ensure the session's day matches
      );
    });

    console.log("Filtered valid sessions:", validSessions.length);

   

    // Extract session IDs and map attendance records
    const sessionIds = validSessions.map((record) => record.session._id);
    const attendanceMap = validSessions.reduce((map, record) => {
      map[record.session._id.toString()] = record._id;
      return map;
    }, {});

    console.log("Valid Session IDs:", sessionIds);

    // Query sessions based on filtered session IDs
    const sessions = await Session.find({
      _id: { $in: sessionIds },
      class: classeId,
      instructor: instructorId,
    }).populate([
      { path: 'timetable', select: 'name' },
      { path: 'subject', select: 'name' },
      { path: 'room', select: 'name' },
      { path: 'subjectType', select: 'type' },
    ]);

    console.log("Sessions found:", sessions.length);

 

    // Attach attendanceInstructor ID to each session
    const response = sessions.map((session) => ({
      ...session.toObject(),
      attendanceInstructorId: attendanceMap[session._id.toString()],
    }));

    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    res.status(500).json({ message: "Internal server error", error });
  }
};
