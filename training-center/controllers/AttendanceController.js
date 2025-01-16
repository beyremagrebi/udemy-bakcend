const Attendance = require("../models/Attendance");
const User = require("../../global/models/User");
const { CenterFormationConfig } = require('../../global/models/ScholarityConfig');

module.exports = {
  async createAttendance(req, res) {
    const { classeId, subjectId, sessionDate, startDate, endDate, students } = req.body;
    try {
      const user = req.user;

      if (!user) {
        return res.status(400).json({ message: 'Unauthorized action' });
      }

      const scholarityConfigId = req.query.scholarityConfigId;
      if (!scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId is required' });
      }

      const attendance = new Attendance({
        instructor: user._id,
        classeId,
        subjectId,
        sessionDate,
        startDate,
        endDate,
        students,
        scholarityConfigId,
      });

      const savedAttendance = await attendance.save();
      const config = await CenterFormationConfig.findById(scholarityConfigId);
      config.attendances.push(savedAttendance._id);
      await config.save();

      return res.status(200).json({ message: 'Attendance recorded successfully', savedAttendance });
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },

  async getAttendance(req, res) {
    const { attendanceId } = req.params;
    try {
      const attendance = await Attendance.findById(attendanceId)
        .populate('instructor')
        .populate('classeId')
        .populate('subjectId')
        .populate('students.student');
      if (!attendance) {
        return res.status(404).json({ message: 'Attendance record not found' });
      }
      res.status(200).json(attendance);
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },

  async getAllAttendances(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const attendances = await Attendance.find({ scholarityConfigId })
        .populate('instructor')
        .populate('classeId')
        .populate('subjectId')
        .populate('students.student');
      res.status(200).json(attendances);
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },

  async updateAttendance(req, res) {
    const { attendanceId } = req.params;
    const { classeId, subjectId, sessionDate, startDate, endDate, students } = req.body;
    try {
      const attendance = await Attendance.findById(attendanceId);
      if (!attendance) {
        return res.status(404).json({ message: 'Attendance record not found' });
      }

      attendance.classeId = classeId || attendance.classeId;
      attendance.subjectId = subjectId || attendance.subjectId;
      attendance.sessionDate = sessionDate || attendance.sessionDate;
      attendance.startDate = startDate || attendance.startDate;
      attendance.endDate = endDate || attendance.endDate;
      attendance.students = students || attendance.students;

      const updatedAttendance = await attendance.save();
      res.status(200).json({ message: 'Attendance updated successfully', updatedAttendance });
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },

  async deleteAttendance(req, res) {
    const { attendanceId } = req.params;
    try {
      const attendance = await Attendance.findById(attendanceId);
      if (!attendance) {
        return res.status(404).json({ message: 'Attendance record not found' });
      }

      await attendance.deleteOne();

      const config = await CenterFormationConfig.findById(attendance.scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: 'ScholarityConfig not found' });
      }

      config.attendances.pull(attendance._id);
      await config.save();

      res.status(200).json({ message: 'Attendance record deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },

  async getStudentsByAttendance(req, res) {
    const { attendanceId } = req.params;
    try {
      const attendance = await Attendance.findById(attendanceId).populate('students.student');
      if (!attendance) {
        return res.status(404).json({ message: 'Attendance record not found' });
      }
      res.status(200).json(attendance.students);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error', error: error.message });
    }
  },

  async getAttendanceByClasse(req, res) {
    const { classId,scholarityConfigId } = req.params;
    const userId = req.user._id;

    try {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      let attendances;

      if (user.role === 'instructor') {
        attendances = await Attendance.find({ classeId: classId, instructor: user._id,scholarityConfigId })
          .populate('instructor')
          .populate('classeId')
          .populate('subjectId')
          .populate('students.student');
          
      } else if (user.role === 'student') {
        attendances = await Attendance.find({ classeId: classId, 'students.student': user._id,scholarityConfigId })
          .populate('instructor')
          .populate('classeId')
          .populate('subjectId')
          .populate('students.student');

        // Filter the students array to only include the specific student
        attendances = attendances.map(attendance => {
          attendance.students = attendance.students.filter(s => s.student._id.equals(user._id));
          return attendance;
        });
      } else {
        // If the user's role is neither instructor nor student, return all attendances for the class
        attendances = await Attendance.find({ classeId: classId,scholarityConfigId })
          .populate('instructor')
          .populate('classeId')
          .populate('subjectId')
          .populate('students.student');
      }

      
      res.status(200).json(attendances);
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },
  async getAttendanceByClassePagination(req, res) {
    const { classId,scholarityConfigId } = req.params;
    const userId = req.user._id;
    const { page, limit } = req.pagination;
    try {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      let attendances;
      let totalAttendances;

      if (user.role === 'instructor') {
        attendances = await Attendance.find({ classeId: classId, instructor: user._id,scholarityConfigId })
          .populate('instructor')
          .populate('classeId')
          .populate('subjectId')
          .populate('students.student')
          .skip((page - 1) * limit)
          .limit(limit);;
          totalAttendances = await Attendance.countDocuments({ classeId: classId, instructor: user._id,scholarityConfigId });
      } else if (user.role === 'student') {
        attendances = await Attendance.find({ classeId: classId, 'students.student': user._id,scholarityConfigId })
          .populate('instructor')
          .populate('classeId')
          .populate('subjectId')
          .populate('students.student')
          .skip((page - 1) * limit)
          .limit(limit);;
          totalAttendances = await Attendance.countDocuments({ classeId: classId, 'students.student': user._id,scholarityConfigId  });
        // Filter the students array to only include the specific student
          attendances = attendances.map(attendance => {
          attendance.students = attendance.students.filter(s => s.student._id.equals(user._id));
          return attendance;
        });
      } else {
        // If the user's role is neither instructor nor student, return all attendances for the class
        attendances = await Attendance.find({ classeId: classId,scholarityConfigId })
          .populate('instructor')
          .populate('classeId')
          .populate('subjectId')
          .populate('students.student')
          .skip((page - 1) * limit)
          .limit(limit);

      totalAttendances = await Attendance.countDocuments({ classeId: classId,scholarityConfigId});
    
      }

      res.status(200).json({
        data: attendances,
        totalPages: Math.ceil(totalAttendances / limit),
        currentPage: page,
      });
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
  },
  async  getAttendancesByStudent(req, res) {
    const { studentId } = req.params; // Assuming studentId is passed as a URL parameter
    const { scholarityConfigId } = req.query; // Optional filtering by scholarityConfigId
  
    try {
      // Build the query object
      const query = {
        "students.student": studentId,
      };
      if (scholarityConfigId) {
        query.scholarityConfigId = scholarityConfigId;
      }
  
      // Fetch attendances
      const attendances = await Attendance.find(query)
      .populate('instructor')
      .populate('classeId')
      .populate('subjectId')
      .populate('students.student');
  
      // Send response
      res.status(200).json(attendances);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message });
    }
  }
};
