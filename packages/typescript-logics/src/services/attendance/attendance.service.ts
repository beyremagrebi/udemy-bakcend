import { Request, Response } from "express";
import mongoose, { Model, Types } from "mongoose";
import { getUserModel, UserDocument } from "../../square/models/user.model";
import { PaginationAndUserRequest, PaginationRequest } from "../../types/pagination";
import { NotificationModel } from "square/global/models/Notification";
import { Attendance } from "../types/attendance.service.types";
import  { UniversityScholarityConfig }  from "square/global/models/ScholarityConfig";


declare global {
    namespace Express {
      interface Request {
        user?: { _id: string; role: string };
        pagination?: PaginationRequest;
      }
    }
  }
  

export class AttendanceService<T extends string = string> {
    private readonly attendanceModel: Model<Attendance<T>>
    private readonly userModel: Model<UserDocument>;
    private readonly scholarityConfigModel: Model<UniversityScholarityConfig>;
    private readonly scholarityConfigType: T;
  
    constructor({
      attendanceModel,
      scholarityConfigType,
      scholarityConfigModel, 
    }: {
      attendanceModel: Model<Attendance<T>>
      scholarityConfigType: T;
      scholarityConfigModel: Model<UniversityScholarityConfig>;
    }) {
      this.attendanceModel = attendanceModel;
      this.userModel = getUserModel();
      this.scholarityConfigType = scholarityConfigType;
      this.scholarityConfigModel = scholarityConfigModel;
      
    }
  
    public async createAttendance(req: Request, res: Response): Promise<Response> {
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
  
        if (!scholarityConfigId) {
          return res.status(400).json({ message: "scholarityConfigId is required" });
        }
  
        const existingAttendance = await this.attendanceModel.findOne({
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
  
        const attendance = new this.attendanceModel({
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
        const studentIds = students.map((s: any) => s.student);
        const studentDetails = await this.userModel.find({ _id: { $in: studentIds } });
  
        if (Array.isArray(studentDetails) && studentDetails.length > 0) {
          await Promise.all(studentDetails.map(async (student) => {
            const token = student.fcmToken;
            if (!token) return;
  
            try {
              const newNotif = new NotificationModel({
                userId: student._id,
                fromUser: user._id,
                title: `Attendance for ${subjectId}`,
                body: `Attendance for ${subjectId} class on ${sessionDate} has been recorded.`,
                screen: savedAttendance._id,
                image: user.imageUrl,
                type: 'Lesson',
              });
              await newNotif.save();
              await sendNotif(
                `${user.firstName} ${user.lastName}`,
                `Attendance for ${subjectId} class on ${sessionDate} has been recorded.`,
                process.env.STUDIFFY_CHANNEL_ID!,
                token,
                user.imageUrl,
                savedAttendance._id
              );
            } catch (err) {
              console.log("Error saving notification:", err);
            }
          }));
        }
  
        const config = await this.scholarityConfigModel.findById(scholarityConfigId);
        if (!config) {
          return res.status(404).json({ message: "Scholarity configuration not found" });
        }
        config.attendances.push(savedAttendance._id);
        await config.save();
  
        const instructorAttendance = await AttendanceInstructor.findById(attendanceId);
        if (!instructorAttendance) {
          return res.status(404).json({ message: "AttendanceInstructor record not found" });
        }
  
        const existingStatus = instructorAttendance.status.find(
          (status: any) => status.exactTime === sessionDate
        );
  
        if (!existingStatus || !existingStatus.presence) {
          if (!existingStatus) {
            instructorAttendance.status.push({
              presence: "Present",
              exactTime: sessionDate,
              validate: "",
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
      } catch (error: any) {
        console.error("Error creating attendance:", error);
        return res.status(500).json({
          message: "Internal Server Error",
          error: error.message,
        });
      }
    }
    public async getAttendance(req: Request, res: Response): Promise<Response> {
        const { attendanceId } = req.params;
        try {
          const attendance = await this.attendanceModel.findById(attendanceId)
            .populate("instructor")
            .populate("classeId")
            .populate({
              path: "subjectId",
              populate: { path: "subject" },
            })
            .populate("students.student");
    
          if (!attendance) {
            return res.status(404).json({ message: "Attendance record not found" });
          }
          return res.status(200).json(attendance);
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
          });
        }
      }
      public async getAllAttendances(req: Request, res: Response): Promise<Response> {
        const { scholarityConfigId } = req.params;
        try {
          const attendances = await this.attendanceModel.find({ scholarityConfigId })
            .populate("instructor")
            .populate("classeId")
            .populate({
              path: "subjectId",
              populate: { path: "subject" },
            })
            .populate("students.student");
    
          return res.status(200).json(attendances);
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
          });
        }
      }
      public async getAllAttendancesPagination(req: PaginationAndUserRequest, res: Response): Promise<Response> {
        const { scholarityConfigId } = req.params;
        const { page = 1, limit = 10 } = req.pagination || {};
    
        try {
          const attendances = await this.attendanceModel.find({ scholarityConfigId })
            .populate("instructor")
            .populate("classeId")
            .populate({
              path: "subjectId",
              populate: { path: "subject" },
            })
            .populate("students.student")
            .skip((page - 1) * limit)
            .limit(limit);
    
          const totalAttendances = await this.attendanceModel.countDocuments({
            scholarityConfigId,
          });
    
          return res.status(200).json({
            data: attendances,
            totalPages: Math.ceil(totalAttendances / limit),
            currentPage: page,
          });
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
          });
        }
      }
      public async updateAttendance(req: Request, res: Response): Promise<Response> {
        const { attendanceId } = req.params;
        const { classeId, subjectId, sessionDate, startDate, endDate, students } = req.body;
    
        try {
          const attendance = await this.attendanceModel.findById(attendanceId);
          if (!attendance) {
            return res.status(404).json({ message: "Attendance record not found" });
          }
    
          attendance.classeId = classeId || attendance.classeId;
          attendance.subjectId = subjectId || attendance.subjectId;
          attendance.sessionDate = sessionDate || attendance.sessionDate;
          attendance.startDate = startDate || attendance.startDate;
          attendance.endDate = endDate || attendance.endDate;
          attendance.students = students || attendance.students;
    
          const updatedAttendance = await attendance.save();
          return res.status(200).json({ 
            message: "Attendance updated successfully", 
            updatedAttendance 
          });
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
          });
        }
      }
      public async deleteAttendance(req: Request, res: Response): Promise<Response> {
        const { attendanceId } = req.params;
        try {
          const attendance = await this.attendanceModel.findById(attendanceId);
          if (!attendance) {
            return res.status(404).json({ message: "Attendance record not found" });
          }
    
          await attendance.deleteOne();
    
          const config = await this.scholarityConfigModel.findById(
            attendance.scholarityConfigId
          );
          if (config) {
            config.attendances.pull(attendance._id);
            await config.save();
          }
    
          return res.status(200).json({ 
            message: "Attendance record deleted successfully" 
          });
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
          });
        }
      }
      public async getStudentsByAttendance(req: Request, res: Response): Promise<Response> {
        const { attendanceId } = req.params;
        try {
          const attendance = await this.attendanceModel.findById(attendanceId)
            .populate("students.student");
    
          if (!attendance) {
            return res.status(404).json({ message: "Attendance record not found" });
          }
          return res.status(200).json(attendance.students);
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal server error",
            error: error.message,
          });
        }
      }
      public async getAttendanceByClasse(req: Request, res: Response): Promise<Response> {
        const { classId, scholarityConfigId } = req.params;
        const userId = req.user?._id;
    
        try {
          const user = await this.userModel.findById(userId);
          if (!user) {
            return res.status(404).json({ message: "User not found" });
          }
    
          let attendances;
          let query: any = { 
            classeId: classId, 
            scholarityConfigId 
          };
    
          if (user.role === "instructor") {
            query.instructor = user._id;
          } else if (user.role === "student") {
            query["students.student"] = user._id;
          } else if (user.role === "responsable") {
            const responsibleFor = user.responsableFor || [];
            query["students.student"] = { $in: responsibleFor };
          }
    
          attendances = await this.attendanceModel.find(query)
            .populate("instructor")
            .populate("classeId")
            .populate({
              path: "subjectId",
              populate: { path: "subject" },
            })
            .populate("students.student");
    
          if (user.role === "student") {
            attendances = attendances.map((attendance) => ({
              ...attendance.toObject(),
              students: attendance.students.filter((s: any) => 
                s.student._id.equals(user._id)
              )
            }));
          } else if (user.role === "responsable") {
            const responsibleFor = user.responsableFor || [];
            attendances = attendances
              .map((attendance) => ({
                ...attendance.toObject(),
                students: attendance.students.filter((s: any) =>
                  responsibleFor.includes(s.student._id.toString())
                )
              }))
              .filter((attendance) => attendance.students.length > 0);
          }
    
          return res.status(200).json(attendances);
        } catch (error: any) {
          return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
          });
        }
      }
    }