const Attendance = require("../models/Attendance")
const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig")
const User = require("../../global/models/User")
const AttendanceInstructor = require("../models/timetable/AttendanceInstructor")
const Notification = require("../../global/models/Notification")
const { sendNotif } = require("../../global/controllers/notifController")

module.exports = {
  async createAttendance(req, res) {
    const {
      classeId,
      subjectId,
      sessionDate,
      startDate,
      endDate,
      students,
      scholarityConfigId,
      attendanceId,
      sessionId,
    } = req.body;
  
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "Unauthorized action" });
      }
  
      // Validate scholarityConfigId
      if (!scholarityConfigId) {
        return res.status(400).json({ message: "scholarityConfigId is required" });
      }
  
      // Check if attendance already exists for the given session details
      const existingAttendance = await Attendance.findOne({
        instructor: user._id,
        classeId,
        subjectId,
        sessionDate,
        startDate,
        endDate,
      });
  
      if (existingAttendance) {
        return res.status(400).json({ message: "You have already marked attendance for this session." });
      }
  
      // Create a new Attendance record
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
      const studentIds = students.map(s => s.student);
      const studentDetails = await User.find({ _id: { $in: studentIds } });

      
    if (Array.isArray(studentDetails) && studentDetails.length > 0) {
      studentDetails.forEach(async (student) => {
        const token = student.fcmToken;
        
        if (token) {

          const message = {
            text: `Attendance for ${subjectId} class on ${sessionDate} has been recorded.`,
            description: `Dear ${student.firstName}, your attendance has been marked as ${student.presence}.`,
            roomId: sessionId,
          };

          try {
            const newNotif = new Notification(
              {
                userId: student._id,
                fromUser: req.user._id,
                title: `Attendance for ${subjectId}`,
                body: message.text,
                screen: savedAttendance._id,
                image: req.user.imageUrl,
                type: 'Lesson',
              }
            );
            await newNotif.save();
            sendNotif(
              `${req.user.firstName} ${req.user.lastName}`,
              message.text,
              process.env.STUDIFFY_CHANNEL_ID,
              token,
              `${req.user.imageUrl}`,
              savedAttendance._id
            );
          } catch (err) {
            console.log("Error saving notification:", err);
          }
        } else {
          console.log(`No FCM token found for student with ID: ${student._id}`);
        }
      });
    } else {
      console.log("No students found to send notifications to.");
    }
  
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "Scholarity configuration not found" });
      }
      config.attendances.push(savedAttendance._id);
      await config.save();
  
      // Update the AttendanceInstructor's status
      const instructorAttendance = await AttendanceInstructor.findById(attendanceId);
      if (!instructorAttendance) {
        return res.status(404).json({ message: "AttendanceInstructor record not found" });
      }
  
      // Add a new status entry
      const existingStatus = instructorAttendance.status.find(
        (status) => status.exactTime === sessionDate
      );
  
      if (!existingStatus || !existingStatus.presence) {
        if (!existingStatus) {
          instructorAttendance.status.push({
            presence: "Present",
            exactTime: sessionDate,
            validate: "", // Default value
          });
        } else {
          existingStatus.presence = "Present";
        }
  
        await instructorAttendance.save();
      }
  
      return res.status(200).json({
        message: "Attendance recorded successfully",
        savedAttendance,
        instructorAttendance,
      });
    } catch (error) {
      console.error("Error creating attendance:", error);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },
  
  

  async getAttendance(req, res) {
    const { attendanceId } = req.params
    try {
      const attendance = await Attendance.findById(attendanceId)
        .populate("instructor")
        .populate("classeId")
        .populate({
          path: "subjectId",
          populate: { path: "subject" },
        })
        .populate("students.student")
      if (!attendance) {
        return res.status(404).json({ message: "Attendance record not found" })
      }
      res.status(200).json(attendance)
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },

  async getAllAttendances(req, res) {
    const { scholarityConfigId } = req.params
    try {
      const attendances = await Attendance.find({ scholarityConfigId })
        .populate("instructor")
        .populate("classeId")
        .populate({
          path: "subjectId",
          populate: { path: "subject" },
        })
        .populate("students.student")
      res.status(200).json(attendances)
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },
  async getAllAttendancesPagination(req, res) {
    const { scholarityConfigId } = req.params
    const { page, limit } = req.pagination

    try {
      const attendances = await Attendance.find({ scholarityConfigId })
        .populate("instructor")
        .populate("classeId")
        .populate({
          path: "subjectId",
          populate: { path: "subject" },
        })
        .populate("students.student")
        .skip((page - 1) * limit)
        .limit(limit)

      // Get total count for pagination info
      const totalAttendances = await Attendance.countDocuments({
        scholarityConfigId,
      })

      res.status(200).json({
        data: attendances,
        totalPages: Math.ceil(totalAttendances / limit),
        currentPage: page,
      })
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },

  async updateAttendance(req, res) {
    const { attendanceId } = req.params
    const { classeId, subjectId, sessionDate, startDate, endDate, students  } =
      req.body
    try {
      const attendance = await Attendance.findById(attendanceId)
      if (!attendance) {
        return res.status(404).json({ message: "Attendance record not found" })
      }

      attendance.classeId = classeId || attendance.classeId
      attendance.subjectId = subjectId || attendance.subjectId
      attendance.sessionDate = sessionDate || attendance.sessionDate
      attendance.startDate = startDate || attendance.startDate
      attendance.endDate = endDate || attendance.endDate
      attendance.students = students || attendance.students

      const updatedAttendance = await attendance.save()
      res
        .status(200)
        .json({ message: "Attendance updated successfully", updatedAttendance })
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },

  async deleteAttendance(req, res) {
    const { attendanceId } = req.params
    try {
      const attendance = await Attendance.findById(attendanceId)
      if (!attendance) {
        return res.status(404).json({ message: "Attendance record not found" })
      }

      await attendance.deleteOne()

      const config = await UniversityScholarityConfig.findById(
        attendance.scholarityConfigId
      )
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" })
      }

      config.attendances.pull(attendance._id)
      await config.save()

      res
        .status(200)
        .json({ message: "Attendance record deleted successfully" })
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },

  async getStudentsByAttendance(req, res) {
    const { attendanceId } = req.params
    try {
      const attendance = await Attendance.findById(attendanceId).populate(
        "students.student"
      )
      if (!attendance) {
        return res.status(404).json({ message: "Attendance record not found" })
      }
      res.status(200).json(attendance.students)
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message })
    }
  },

  async getAttendanceByClasse(req, res) {
    const { classId, scholarityConfigId } = req.params
    const userId = req.user._id

    try {
      const user = await User.findById(userId)
      if (!user) {
        return res.status(404).json({ message: "User not found" })
      }

      let attendances

      if (user.role === "instructor") {
        attendances = await Attendance.find({
          classeId: classId,
          instructor: user._id,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")
      } else if (user.role === "student") {
        attendances = await Attendance.find({
          classeId: classId,
          "students.student": user._id,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")

        // Filter the students array to only include the specific student
        attendances = attendances.map((attendance) => {
          attendance.students = attendance.students.filter((s) =>
            s.student._id.equals(user._id)
          )
          return attendance
        })
      } else if (user.role === "responsable") {
        // Get the list of students the responsable is responsible for
        const responsibleFor = user.responsableFor || []

        // Find attendance records for the class and filter them based on the responsable's list of students
        attendances = await Attendance.find({
          classeId: classId,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")

        // Filter the attendance records to include only those that have students in the responsable's list
        attendances = attendances.map((attendance) => {
          attendance.students = attendance.students.filter((s) =>
            responsibleFor.includes(s.student._id.toString())
          )
          return attendance
        })

        // Further filter to remove attendance records that don't include any of the responsable's students
        attendances = attendances.filter(
          (attendance) => attendance.students.length > 0
        )
      } else {
        // If the user's role is neither instructor nor student, return all attendances for the class
        attendances = await Attendance.find({
          classeId: classId,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")
      }

      res.status(200).json(attendances)
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },

  async getAttendanceByClassePagination(req, res) {
    const { classId, scholarityConfigId } = req.params
    const { page, limit } = req.pagination

    const userId = req.user._id

    try {
      const user = await User.findById(userId)
      if (!user) {
        return res.status(404).json({ message: "User not found" })
      }

      let attendances
      let totalAttendances

      if (user.role === "instructor") {
        attendances = await Attendance.find({
          classeId: classId,
          instructor: user._id,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")
          .skip((page - 1) * limit)
          .limit(limit)

        totalAttendances = await Attendance.countDocuments({
          classeId: classId,
          instructor: user._id,
          scholarityConfigId,
        })
      } else if (user.role === "student") {
        attendances = await Attendance.find({
          classeId: classId,
          "students.student": user._id,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")
          .skip((page - 1) * limit)
          .limit(limit)

        totalAttendances = await Attendance.countDocuments({
          classeId: classId,
          "students.student": user._id,
          scholarityConfigId,
        })

        // Filter the students array to only include the specific student
        attendances = attendances.map((attendance) => {
          attendance.students = attendance.students.filter((s) =>
            s.student._id.equals(user._id)
          )
          return attendance
        })
      } else {
        // If the user's role is neither instructor nor student, return all attendances for the class
        attendances = await Attendance.find({
          classeId: classId,
          scholarityConfigId,
        })
          .populate("instructor")
          .populate("classeId")
          .populate({
            path: "subjectId",
            populate: { path: "subject" },
          })
          .populate("students.student")
          .skip((page - 1) * limit)
          .limit(limit)

        totalAttendances = await Attendance.countDocuments({
          classeId: classId,
          scholarityConfigId,
        })
      }

      res.status(200).json({
        data: attendances,
        totalPages: Math.ceil(totalAttendances / limit),
        currentPage: page,
      })
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message })
    }
  },
  async getStudentsAbsence(req, res) {
    const { classeId, subjectId } = req.params
    try {
      // Fetch attendance records filtered by classeId and subjectId
      const attendanceRecords = await Attendance.find({
        classeId: classeId,
        subjectId: subjectId,
      }).populate("students.student", "firstName lastName")

      const studentSummary = {}

      // Loop through each attendance record
      attendanceRecords.forEach((record) => {


        // Loop through each student in the attendance record
        record.students.forEach((student) => {
          const studentId = student.student._id.toString()

          // Initialize student summary if it doesn't exist
          if (!studentSummary[studentId]) {
            studentSummary[studentId] = {
              studentId: student.student._id,
              fullName: `${student.student.firstName} ${student.student.lastName}`,
              presenceCount: 0,
              absenceCount: 0,
              subjectId: record.subjectId,
              elimination: student.elimination,
            }
          }

          // Update presence or absence count
          if (student.presence === "present") {
            studentSummary[studentId].presenceCount += 1
          } else if (student.presence === "absent") {
            studentSummary[studentId].absenceCount += 1
          }
        })
      })

      // Convert the summary object to an array for response
      const summaryArray = Object.values(studentSummary)

      // Send the response with student attendance summary
      return res.status(200).json(summaryArray)
    } catch (error) {
      console.error("Error fetching student attendance summary:", error)
      return res.status(500).json({
        message: "Error fetching student attendance summary",
        error: error.message,
      })
    }
  },

  async updateElimintation(req, res) {
    try {
      const { arrayOfSubjectAndStudentId } = req.body
      // arrayOfSubjectAndStudentId=[
      //   {
      //     studentId: "...",
      //     subjectId: "..."
      //   }
      // ]

      // Loop over each pair of studentId and subjectId
      for (let { studentId, subjectId } of arrayOfSubjectAndStudentId) {
        // Find all attendance records matching the subjectId
        const attendanceRecords = await Attendance.find({
          subjectId: subjectId,
        })

        // Loop through each attendance record
        for (let attendance of attendanceRecords) {
          // Check if the student exists in the 'students' array and update elimination field
          const updatedStudents = attendance.students.map((student) => {
            if (student.student.toString() === studentId.toString()) {
              // Update the elimination field for the specific student
              return {
                student: student.student, // Keep the student ID
                presence: student.presence, // Keep the presence field
                elimination: !student.elimination, // Invert the elimination field
                _id: student._id, // Keep the _id
              }
            }
            return student
          })

          // Update the attendance record with the modified 'students' array
          await Attendance.findByIdAndUpdate(
            attendance._id,
            { students: updatedStudents }, // Update the students array
            { new: true } // Return the updated document
          )
        }
      }

      return res.status(200).json("Updating students elimination réussi")
    } catch (error) {
      return res.status(500).json({
        message: "Error updating student elimination status",
        error: error.message,
      })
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
      .populate("instructor")
      .populate("classeId")
      .populate({
        path: "subjectId",
        populate: { path: "subject" , },
      })
      .populate("students.student")
      
      // Send response
      res.status(200).json(attendances);
      console.log(attendances)
    } catch (error) {
      res
        .status(500)
        .json({ message: "Internal Server Error", error: error.message });
    }
  },
  async getAllSubjectEliminéByStudentId(req, res) {
    try {
      const { studentId } = req.params;
  
      const eliminatedSubjects = await Attendance.find({
        "students": { 
          $elemMatch: { student: studentId, elimination: true }
        }
      })
      .populate("instructor")
      .populate({
        path: "subjectId",
        populate: { path: "subject" }
      });
  
      // Remove duplicates based on subjectId
      const uniqueSubjects = [];
      const seenSubjects = new Set();
  
      for (const record of eliminatedSubjects) {
        const subjectId = record?.subjectId?._id?.toString();
        if (!seenSubjects.has(subjectId)) {
          seenSubjects.add(subjectId);
          uniqueSubjects.push(record);
        }
      }
  
      return res.status(200).json(uniqueSubjects);
    } catch (error) {
      return res.status(500).json({
        message: "Error retrieving eliminated subjects",
        error: error.message,
      });
    }
  },


  async getStudentAttendanceByID(req, res) {
    try {
        const { studentID } = req.params;

        const attendanceRecords = await Attendance.find({
            "students.student": studentID,
        })
        .populate({
            path: "subjectId",
            populate: {
                path: "subject", // Populate the subject inside subjectId
                model: "SubjectFaculty"
            }
        });

        // console.log("attendanceRecords", attendanceRecords);

        // if (!attendanceRecords || attendanceRecords.length === 0) {
        //     return res.status(404).json({ message: "No attendance records found for this student." });
        // }

        // const attendanceBySubject = {};

        // attendanceRecords.forEach((record) => {
        //     const subjectName = record.subjectId?.subject?.name || record.subjectId?.name || "Unknown Subject";
        //     const subjectType = record.subjectId.type || "Unknown Type"; // Default to "Unknown Type" if undefined

        //     console.log("Subject Name:", subjectName, "Subject Type:", subjectType);

        //     if (!subjectName || !subjectType) return;

        //     // Initialize structure if not exists
        //     if (!attendanceBySubject[subjectName]) {
        //         attendanceBySubject[subjectName] = {};
        //     }
        //     if (!attendanceBySubject[subjectName][subjectType]) {
        //         attendanceBySubject[subjectName][subjectType] = { presenceCount: 0, absenceCount: 0 };
        //     }

        //     // Find the student's attendance in the session
        //     const studentAttendance = record.students.find(
        //         (s) => s.student.toString() === studentID
        //     );

        //     if (studentAttendance) {
        //         if (studentAttendance.presence === "present") {
        //             attendanceBySubject[subjectName][subjectType].presenceCount++;
        //         } else {
        //             attendanceBySubject[subjectName][subjectType].absenceCount++;
        //         }
        //     }
        // });

        res.send(attendanceRecords );
    } catch (error) {
        console.error("Error fetching student attendance:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


  
  


  
  
  
}
