import { Request, Response } from "express";
import { Model, Document, Types } from "mongoose";
import { UserDocument, getUserModel } from "../../square/models/user.model";
import { PaginationAndUserRequest } from "../../types/pagination";
//import { NotificationModel } from "square/global/models/Notification";
import { ScholarityConfig, UniversityScholarityConfig } from "square/global/models/ScholarityConfig";
import admin from 'firebase-admin';
import path from 'path';
import fs from 'fs';
import { IAttendanceForm, IAttendanceStudent } from "../../types/forms/attendance.interface";
import { ScholarityConfigModelType } from "../types/attendance.service.types";
import { AttendanceInstructorLycee } from "../../lycee/models/attendanceInstructor.model";
import { AttendanceInstructorCollege } from "../../college/models/attendanceInstrcutor.model";



// Firebase initialization
const initializeFirebase = (() => {
  let firebaseAdminInstance: typeof admin | null = null;

  return (): typeof admin => {
    if (firebaseAdminInstance) {
      return firebaseAdminInstance;
    }

    const serviceAccountPath = path.join(__dirname, 'studiffy-server-key.json');

    if (!fs.existsSync(serviceAccountPath)) {
      throw new Error(`Service account JSON file not found at: ${serviceAccountPath}`);
    }

    try {
      admin.initializeApp({
        credential: admin.credential.cert(require(serviceAccountPath)),
      });
      firebaseAdminInstance = admin;
    } catch (error: any) {
      throw new Error(`Error initializing Firebase: ${error.message}`);
    }

    return firebaseAdminInstance;
  };
})();

const getAdmin = (): typeof admin => initializeFirebase();

const sendNotif = async (
  title: string,
  body: string,
  channelId: string,
  fcmToken: string,
  imageUrl?: string,
  data?: any
): Promise<void> => {
  try {
    const admin = getAdmin();

    if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.trim().length === 0) {
      return;
    }

    const serverUrl = process.env.SERVER_URL;
    const formattedServerUrl = serverUrl?.endsWith('/') ? serverUrl : serverUrl + '/';
    const image = imageUrl ? formattedServerUrl + imageUrl : undefined;
    
    const message: admin.messaging.Message = {
      android: {
        notification: {
          channelId: channelId,
          ...(imageUrl ? { imageUrl: image } : {}), 
        },
        data: {
          chatId: data,
        },
      },
      notification: {
        title: title,
        body: body,
      },
      token: fcmToken,
    };

    try {
      await admin.messaging().send(message);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  } catch (e) {
    console.error('Error in pushNotificationToOneUser:', e);
  }
};

export class AttendanceService<T extends string = string> {
  private readonly attendanceModel: Model<IAttendanceForm<T>>;
  private readonly userModel: Model<UserDocument>;
  private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
  private readonly scholarityConfigType: T;
  private readonly facilityType: 'lycee' | 'college'; 

  constructor({
    attendanceModel,
    scholarityConfigType,
    scholarityConfigModel, 
    facilityType = 'lycee', 
  }: {
    attendanceModel: Model<IAttendanceForm<T>>;
    scholarityConfigType: T;
    scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
    facilityType?: 'lycee' | 'college';
  }) {
    this.attendanceModel = attendanceModel;
    this.userModel = getUserModel();
    this.scholarityConfigType = scholarityConfigType;
    this.scholarityConfigModel = scholarityConfigModel;
    this.facilityType = facilityType;
  }

  private getInstructorAttendanceModel() {
    return this.facilityType === 'lycee' 
      ? AttendanceInstructorLycee 
      : AttendanceInstructorCollege;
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
      const user = req.user as UserDocument;
      if (!user) {
        return res.status(401).json({ message: "Unauthorized action" });
      }

      // Validate scholarityConfigId
      if (!scholarityConfigId) {
        return res.status(400).json({ message: "scholarityConfigId is required" });
      }

      // Check if attendance already exists for the given session details
      const existingAttendance = await this.attendanceModel.findOne({
        instructor: user._id,
        classeId,
        subjectId,
        sessionDate,
        startDate,
        endDate,
      });

      if (existingAttendance) {
        return res.status(400).json({ 
          message: "You have already marked attendance for this session." 
        });
      }

      // Create a new Attendance record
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
        studentDetails.forEach(async (student) => {
          const token = student.fcmToken;
          
          if (token) {
            const message = {
              text: `Attendance for ${subjectId} class on ${sessionDate} has been recorded.`,
              description: `Dear ${student.firstName}, your attendance has been marked as ${student.presence}.`,
              roomId: sessionId,
            };

            try {              
              await sendNotif(
                `${user.firstName} ${user.lastName}`,
                message.text,
                process.env.STUDIFFY_CHANNEL_ID!,
                token,
                user.imageUrl,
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

      const config = await this.scholarityConfigModel.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "Scholarity configuration not found" });
      }
      
      // Update the AttendanceInstructor's status
      /* const InstructorAttendanceModel = this.getInstructorAttendanceModel();
      const instructorAttendance = await InstructorAttendanceModel.findById(attendanceId); */
      const instructorAttendance = await (this.getInstructorAttendanceModel() as typeof AttendanceInstructorLycee).findById(attendanceId);
      if (!instructorAttendance) {
        return res.status(404).json({ message: "AttendanceInstructor record not found" });
      }

      // Add a new status entry
      const existingStatus = instructorAttendance.status.find(
        (status: any) => status.exactTime === sessionDate
      );

      if (!existingStatus) {
        instructorAttendance.status.push({
         _id: new Types.ObjectId(),
          presence: "Present",
          exactTime: sessionDate,
          validate: "",
        });
        await instructorAttendance.save();
      } else if (existingStatus.presence === "Neutre") {
        existingStatus.presence = "Present";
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
        return res.status(404).json({ message: "Attendance not found" });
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
        return res.status(404).json({ message: "Attendance not found" });
      }

      const updateData: Partial<IAttendanceForm> = {};
      if (classeId) updateData.classeId = classeId;
      if (subjectId) updateData.subjectId = subjectId;
      if (sessionDate) updateData.sessionDate = sessionDate;
      if (startDate) updateData.startDate = startDate;
      if (endDate) updateData.endDate = endDate;
      if (students) updateData.students = students;

      const updatedAttendance = await this.attendanceModel.findByIdAndUpdate(
        attendanceId,
        updateData,
        { new: true }
      );

      return res.status(200).json({ 
        message: "Attendance updated", 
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
        return res.status(404).json({ message: "Attendance not found" });
      }

      const scholarityConfigId = attendance.scholarityConfigId;
      await attendance.deleteOne();

    /*   if (scholarityConfigId) {
        const config = await this.scholarityConfigModel.findById(scholarityConfigId);
        if (config && Array.isArray(config.attendances)) {
          config.attendances = config.attendances.filter(
            (id: Types.ObjectId) => !id.equals(attendance._id)
          );
          await config.save();
        }
      } */

      return res.status(200).json({ 
        message: "Attendance deleted" 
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
      
      const students = attendance.get('students');
      return res.status(200).json(students);
    } catch (error: any) {
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  }
  
  public async getAttendanceByClasse(req: Request, res: Response): Promise<Response> {
    const { classId, scholarityConfigId } = req.params;
    
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    const userId = req.user._id instanceof Types.ObjectId 
      ? req.user._id 
      : new Types.ObjectId(String(req.user._id));

    try {
      const user = await this.userModel.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let query: any = { 
        classeId: classId, 
        scholarityConfigId 
      };

      if (user.role === "instructor") {
        query.instructor = userId;
      } else if (user.role === "student") {
        query["students.student"] = userId;
      } else if (user.role === "responsable") {
        const responsibleFor = user.responsableFor || [];
        query["students.student"] = { $in: responsibleFor };
      }

      const attendances = await this.attendanceModel.find(query)
        .populate("instructor")
        .populate("classeId")
        .populate({
          path: "subjectId",
          populate: { path: "subject" },
        })
        .populate("students.student");

      let results: any[] = [];
      
      if (user.role === "student") {
        results = attendances.map((attendance) => {
          const doc = attendance.toObject();
          doc.students = doc.students.filter((s: any) => 
            s.student._id.toString() === userId.toString()
          );
          return doc;
        });
      } else if (user.role === "responsable") {
        const responsibleFor = user.responsableFor || [];
        const responsibleIds = responsibleFor.map((id: any) => 
          typeof id === 'string' ? id : id.toString()
        );
        
        results = attendances.map((attendance) => {
          const doc = attendance.toObject();
          doc.students = doc.students.filter((s: any) =>
            responsibleIds.includes(s.student._id.toString())
          );
          return doc;
        }).filter((doc) => doc.students.length > 0);
      } else {
        results = attendances.map(a => a.toObject());
      }

      return res.status(200).json(results);
    } catch (error: any) {
      return res.status(500).json({
        message: "Internal Server Error",
        error: error.message,
      });
    }
  }

  public async getAttendanceByClassePagination(req: PaginationAndUserRequest, res: Response): Promise<Response> {
    const { classId, scholarityConfigId } = req.params;
    const { page = 1, limit = 10 } = req.pagination || {};

    if (!req.user || !req.user._id) {
        return res.status(401).json({ message: "User not authenticated" });
    }

    let userId: Types.ObjectId;
    try {
        userId = new Types.ObjectId(req.user._id.toString());
    } catch (error) {
        return res.status(400).json({ message: "Invalid user ID format" });
    }

    try {
        const user = await this.userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        let query: any = { 
            classeId: classId, 
            scholarityConfigId 
        };

        if (user.role === "instructor") {
            query.instructor = userId;
        } else if (user.role === "student") {
            query["students.student"] = userId;
        } else if (user.role === "responsable") {
            const responsibleFor = user.responsableFor || [];
            query["students.student"] = { $in: responsibleFor };
        }

        const attendances = await this.attendanceModel.find(query)
            .populate("instructor")
            .populate("classeId")
            .populate({
                path: "subjectId",
                populate: { path: "subject" },
            })
            .populate("students.student")
            .skip((page - 1) * limit)
            .limit(limit);

        const totalAttendances = await this.attendanceModel.countDocuments(query);

        let results: any[] = [];
        
        if (user.role === "student") {
            results = attendances.map((attendance) => {
                const doc = attendance.toObject();
                doc.students = doc.students.filter((s: any) => 
                    s.student._id.toString() === userId.toString()
                );
                return doc;
            });
        } else if (user.role === "responsable") {
            const responsibleFor = user.responsableFor || [];
            const responsibleIds = responsibleFor.map((id: any) => id.toString());
            
            results = attendances.map((attendance) => {
                const doc = attendance.toObject();
                doc.students = doc.students.filter((s: any) =>
                    responsibleIds.includes(s.student._id.toString())
                );
                return doc;
            }).filter((doc) => doc.students.length > 0);
        } else {
            results = attendances.map(a => a.toObject());
        }

        return res.status(200).json({
            data: results,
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
}