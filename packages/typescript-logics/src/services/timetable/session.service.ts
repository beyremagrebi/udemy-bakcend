import { Request, Response } from 'express';
import moment from 'moment';
import mongoose, { Model, Types } from 'mongoose';
import { ClasseModelType } from '../types/classe.service.types';
import {
  IAttendanceModelType,
  IMainPlanningModelType,
  IreviouModelType,
  ISessionModelType,
  TimetableModelType,
} from '../types/session.service.types';
export class SessionService<T extends string> {
  private readonly sessionModel: Model<ISessionModelType<T>>;
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly timetableModel: Model<TimetableModelType<T>>;
  private readonly mainPlanningModel: Model<IMainPlanningModelType<T>>;
  private readonly reviouModel: Model<IreviouModelType<T>>;
  private readonly attendanceModel: Model<IAttendanceModelType<T>>;

  private readonly scholarityConfigType: T;

  constructor({
    SessionModel,
    scholarityConfigType,
    ClasseModel,
    TimetableModel,
    MainPlanningModel,
    ReviouModel,
    AttendanceModel,
  }: {
    SessionModel: Model<ISessionModelType<T>>;
    ClasseModel: Model<ClasseModelType<T>>;
    TimetableModel: Model<TimetableModelType<T>>;
    MainPlanningModel: Model<IMainPlanningModelType<T>>;
    ReviouModel: Model<IreviouModelType<T>>;
    AttendanceModel: Model<IAttendanceModelType<T>>;

    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.sessionModel = SessionModel;
    this.classeModel = ClasseModel;
    this.timetableModel = TimetableModel;
    this.mainPlanningModel = MainPlanningModel;
    this.reviouModel = ReviouModel;
    this.attendanceModel = AttendanceModel;
  }

  async getMainPlanningByConfigId(req: Request, res: Response): Promise<Response> {
    const { configId } = req.params;
    const { limit, page, vote, type, dateDebut, dateFin, periode} = req.query
    const parsedLimit = parseInt(limit as string) || 10;
    const parsedPage = parseInt(page as string) || 1;
    try {
       // Build the base query
       let query: Record<string, any> = { ScholarityConfigId: configId };

    if (vote) {
      query.vote = Number(vote);
    }

    if (type) {
      query.type = type;
    }
      // Prepare timetable subquery for date range and sousPeriode
      let timetableQuery: Record<string, any> = {};
        if (dateDebut) {
          timetableQuery.DateDebut = { $gte: new Date(dateDebut as string) };
        }
        if (dateFin) {
          timetableQuery.DateFin = { $lte: new Date(dateFin as string) };
        }
        if (periode) {
          timetableQuery.periodeId = periode;
        }
    
        // If any timetable filters are applied, add them to the main query
        if (Object.keys(timetableQuery).length > 0) {
          query.TimeTables = {
            $in: await this.timetableModel.find(timetableQuery).distinct('_id')
          };
        }
      const mainPlanning = await this.mainPlanningModel
        .find(query)
        .populate({
          path: 'TimeTables',
          populate: [{ path: 'config' }, { path: 'class', select: 'name' }],
        })
        .populate({
          path: 'revious',
          populate: {
            path: 'userId',
            select: '_id',
          },
          select: 'rate userId',
        }).skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit);

      const totalMainPlannings = await this.mainPlanningModel.countDocuments(query);

      return res.status(200).json({
        data: mainPlanning,
        totalPages: Math.ceil(totalMainPlannings / parsedLimit),
        currentPage: parsedPage,
      });
    } catch (error: any) {
      console.error('Error fetching main planning:', error);
      return res.status(500).json({
        message: `Error fetching timetable configurations: ${error.message}`,
      });
    }
  }
  async getEmploiByMainPlannigID(req: Request, res: Response): Promise<Response> {
    const { PlannigId } = req.params;

    try {
      const mainPlannig = await this.mainPlanningModel.findById(PlannigId).populate({
        path: 'TimeTables',
        populate: {
          path: 'class',
        },
      });
      return res.status(200).json(mainPlannig);
    } catch (error: any) {
      console.error('Error fetching main planning:', error);
      return res.status(500).json({
        message: `Error fetching timetable configurations: ${error.message}`,
      });
    }
  }
  async getByTimetable(req: Request, res: Response): Promise<any> {
    try {
      const { timetable, mainPlaning } = req.query;

      const resultTimetable = await this.timetableModel.find({
        _id: timetable,
        mainPlaning: mainPlaning,
      });

      console.log('resultTimetable', resultTimetable);

      if (resultTimetable.length === 1) {
        const session = await this.sessionModel
          .find({ timetable: resultTimetable[0]._id }) // use _id directly
          .populate('subject subjectType instructor class room')
          .populate({
            path: 'timetable',
            populate: { path: 'config' },
          })
          .populate({
            path: 'subjectType',
            populate: { path: 'subject' },
          });

        console.log('session', session);
        return res.json(session);
      } else if (resultTimetable.length > 1) {
        return res.status(400).json({ message: 'Multiple timetables were found' });
      } else {
        return res.status(400).json({ message: 'Timetable not found' });
      }
    } catch (error) {
      console.error('Error in getByTimetable:', error);
      return res.status(500).json({ message: 'Server error', error });
    }
  }

  async deleteMainPlannig(req: Request, res: Response): Promise<any> {
    const { mainPlannigId } = req.params;

    try {
      // Step 1: Find the MainPlannig to delete
      const mainPlannig = await this.mainPlanningModel.findById(mainPlannigId);

      if (!mainPlannig) {
        return res.status(404).json({ error: 'MainPlannig not found.' });
      }

      const timetableIds = mainPlannig.TimeTables;

      await this.sessionModel.deleteMany({ timetable: { $in: timetableIds } });

      await this.timetableModel.deleteMany({ _id: { $in: timetableIds } });

      await this.mainPlanningModel.findByIdAndDelete(mainPlannigId);

      return res.json({
        message:
          'MainPlannig and related Timetables and Sessions deleted successfully.',
      });
    } catch (error) {
      console.error('Error deleting MainPlannig and related data:', error);
      return res
        .status(500)
        .json({ error: 'Failed to delete MainPlannig and related data.' });
    }
  }
  async updateTimetableDatesByMainPlanning(
    req: Request,
    res: Response,
  ): Promise<any> {
    const { mainPlanningId } = req.params;
    const { DateDebut, DateFin } = req.body;

    try {
      // Check if MainPlannig exists
      const mainPlanning = await this.mainPlanningModel.findById(mainPlanningId);
      if (!mainPlanning) {
        return res.status(404).json({ error: 'MainPlannig not found' });
      }

      // Update DateDebut and DateFin for all associated Timetables
      await this.timetableModel.updateMany(
        { mainPlaning: mainPlanningId },
        {
          ...(DateDebut && { DateDebut }),
          ...(DateFin && { DateFin }),
        },
      );

      // Fetch updated Timetables  nto return them in the response
      const updatedTimetables = await this.timetableModel.find({
        mainPlaning: mainPlanningId,
      });

      return res.json({
        message: 'Timetables updated successfully',
        updatedTimetables,
      });
    } catch (error) {
      console.error('Error updating timetables:', error);
      return res.status(500).json({ error: 'Failed to update timetables' });
    }
  }

  async updateValidate(req: Request, res: Response): Promise<any> {
    const { id } = req.params;
    const { validate } = req.body;

    try {
      const currentMainPlannig = await this.mainPlanningModel.findById(id);

      if (!currentMainPlannig) {
        return res.status(404).json({ message: 'MainPlannig not found.' });
      }

      if (validate === true) {
        const existingValidated = await this.mainPlanningModel.findOne({
          config: currentMainPlannig.config,
          validate: true,
        });

        if (existingValidated && existingValidated._id.toString() !== id) {
          await this.mainPlanningModel.findByIdAndUpdate(existingValidated._id, {
            validate: false,
          });
        }
      }

      const updatedMainPlannig = await this.mainPlanningModel.findByIdAndUpdate(
        id,
        { validate },
        { new: true },
      );

      res.json({
        message: 'Validate field updated successfully.',
        mainPlannig: updatedMainPlannig,
      });
    } catch (error) {
      console.error('Error updating validate field:', error);
      res.status(500).json({ message: 'Error updating validate field.', error });
    }
  }

  async deleteSession(req: Request, res: Response): Promise<any> {
    try {
      const session = await this.sessionModel.findByIdAndDelete(req.params.id);

      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }

      res.json({ message: 'Session deleted successfully', data: session });
    } catch (error) {
      console.error('Error deleting session:', error);
      res.status(500).json({ message: 'Error deleting session', error });
    }
  }
  async getPlaningActuelByStudent(req: Request, res: Response): Promise<any> {
    try {
      const { studentId } = req.params;
      const { mainplannig } = req.query;

      if (!mongoose.Types.ObjectId.isValid(studentId) || !mainplannig) {
        res
          .status(400)
          .json({ message: 'Invalid studentId or missing mainplannig' });
        return;
      }

      // Step 1: Find all classes where this student belongs
      const classes = await this.classeModel.find({ students: studentId });

      if (!classes || classes.length === 0) {
        res
          .status(404)
          .json({ message: 'Aucune classe trouvée pour cet étudiant.' });
        return;
      }

      const classIds = classes.map((cls) => cls._id);

      // Step 2: Find all timetables matching these classes and the main planning
      const timetables = await this.timetableModel.find({
        class: { $in: classIds },
        mainPlaning: new mongoose.Types.ObjectId(mainplannig as string),
      });

      if (!timetables || timetables.length === 0) {
        res
          .status(404)
          .json({ message: 'Aucun planning trouvé pour cet étudiant.' });
        return;
      }

      const timetableIds = timetables.map((t) => t._id);

      // Step 3: Find sessions for those timetables
      const sessions = await this.sessionModel
        .find({ timetable: { $in: timetableIds } })
        .populate('subject subjectType instructor class room')
        .populate({
          path: 'subjectType',
          populate: { path: 'subject' },
        })
        .populate({
          path: 'timetable',
          populate: [{ path: 'config' }, { path: 'class', select: 'name' }],
        });

      // Optional: filter out sessions with missing timetable
      const filteredSessions = sessions.filter((session) => session.timetable);

      res.json({ filteredSessions });
    } catch (error) {
      console.error('Error fetching planning:', error);
      res.status(500).json({ message: 'Erreur serveur', error });
    }
  }
  async getPlaningActuelByInstructorID(req: Request, res: Response): Promise<any> {
    try {
      const { instructor } = req.params;

      // Get the current main planning
      const mainPlannig = await this.mainPlanningModel.findOne({ validate: true });
      if (!mainPlannig) {
        return null;
      }

      // Get all sessions for this instructor
      const sessions = await this.sessionModel
        .find({ instructor })
        .populate('subject subjectType instructor class room')
        .populate({
          path: 'subjectType',
          populate: { path: 'subject' },
        })
        .populate({
          path: 'timetable',
          populate: { path: 'config' },
        });

      // Filter sessions that belong to the current validated planning and haven't finished
      const filteredSessions = sessions.filter((session) => {
        const timetable = session.timetable as any; // or as Timetable if you have the interface
        return (
          timetable &&
          timetable.DateFin >= new Date() &&
          timetable.mainPlaning?.toString() === mainPlannig?._id.toString()
        );
      });

      return res.json({
        mainPlannig,
        timetables: mainPlannig.TimeTables,
        sessions: filteredSessions,
      });
    } catch (error) {
      console.error('Error fetching sessions for instructor:', error);
      return res.status(500).json({
        message: 'An error occurred while fetching sessions.',
        error,
      });
    }
  }
  async getByInstructor(req: Request, res: Response): Promise<any> {
    try {
      const { instructor, mainPlaning } = req.query;

      // Fetch all sessions for the given instructor
      const sessions = await this.sessionModel
        .find({ instructor })
        .populate('subject subjectType instructor class room timetable')
        .populate({
          path: 'timetable',
          populate: {
            path: 'config',
          },
        })
        .populate({
          path: 'subjectType',
          populate: { path: 'subject' },
        });

      const mainPlaningId = new mongoose.Types.ObjectId(mainPlaning as string);

      // Filter sessions by valid date and matching mainPlaning
      const filteredSessions = sessions.filter((session) => {
        const timetable = session.timetable as any; // You can type this better if you have interfaces

        return (
          timetable &&
          new Date(timetable.DateFin) >= new Date() &&
          timetable.mainPlaning?.toString() === mainPlaningId.toString()
        );
      });

      if (filteredSessions.length > 0) {
        return res.json(filteredSessions);
      } else {
        return res
          .status(404)
          .json({ message: 'No valid sessions found for this instructor' });
      }
    } catch (error) {
      console.error('Error fetching sessions by instructor:', error);
      return res.status(500).json({ message: 'Server error', error });
    }
  }

  async voteMainPlaning(req: Request, res: Response): Promise<Response> {
    const user = req.user; // Assuming user has _id
    const { vote, mainPlaningId } = req.body as {
      vote: number;
      mainPlaningId: string;
    };

    if (!user?._id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (typeof vote !== 'number' || vote < 1 || vote > 5) {
      return res.status(400).json({ message: 'Invalid vote value' });
    }

    try {
      const mainPlaning = await this.mainPlanningModel.findById(mainPlaningId);
      if (!mainPlaning) {
        return res.status(404).json({ message: 'Main Planning not found' });
      }

      // Check if the user has already voted
      let userVote = await this.reviouModel.findOne({
        mainPlaning: mainPlaning._id,
        userId: user._id,
      });

      if (userVote) {
        // Update the existing vote
        userVote.rate = vote;
        await userVote.save();
      } else {
        // Create a new vote
        userVote = new this.reviouModel({
          mainPlaning: mainPlaning._id,
          rate: vote,
          userId: user._id,
        });
        const savedReviouw = await userVote.save();

        // Add the new vote reference to the mainPlaning
        if (!mainPlaning.revious) {
          mainPlaning.revious = [];
        }
        mainPlaning.revious.push(savedReviouw._id);
      }

      // Recalculate the average vote
      const revious = await this.reviouModel.find({ mainPlaning: mainPlaning._id });
      const avgVote =
        revious.reduce((sum, rev) => sum + rev.rate!, 0) / revious.length;
      mainPlaning.vote = avgVote;
      await mainPlaning.save();

      return res.status(200).json(mainPlaning);
    } catch (error) {
      console.error('Error in voteMainPlaning:', error);
      return res.status(500).json({
        message: 'An error occurred while processing your vote.',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
  async getAllAttendancebyBloc(req: Request, res: Response): Promise<Response> {
    try {
      const { date, startTimeRange, endTimeRange, mainPlaning } = req.query;
      const { blocId } = req.params;

      const inputDate = moment(date as string, 'DD/MM/YYYY').startOf('day');
      const startTimeFilter = moment(startTimeRange as string, 'HH:mm');
      const endTimeFilter = moment(endTimeRange as string, 'HH:mm');

      const attendances = await this.attendanceModel
        .find({
          mainPlaning: mainPlaning,
          bloc: blocId,
        })
        .populate({
          path: 'session',
          populate: [{ path: 'subject' }, { path: 'instructor' }, { path: 'class' }],
        })
        .populate('bloc')
        .populate('salle');

      const inputDayOfWeek = inputDate.format('dddd').toLowerCase();

      const filteredAttendances = attendances.filter((attendance) => {
        if (!attendance.session) return false;

        const sessionStartTime = moment(attendance.session.startTime, 'HH:mm');
        const sessionEndTime = moment(attendance.session.endTime, 'HH:mm');
        const sessionDay = attendance.session.day?.toLowerCase();

        return (
          sessionDay === inputDayOfWeek &&
          ((sessionStartTime.isSameOrAfter(startTimeFilter) &&
            sessionStartTime.isBefore(endTimeFilter)) ||
            (sessionEndTime.isAfter(startTimeFilter) &&
              sessionEndTime.isSameOrBefore(endTimeFilter)) ||
            (sessionStartTime.isBefore(startTimeFilter) &&
              sessionEndTime.isAfter(endTimeFilter)))
        );
      });

      const finalAttendance = filteredAttendances.map((attendance) => {
        const statusForDate = attendance.status.filter((statu) => {
          const statuDate = moment(statu.exactTime, 'DD/MM/YYYY');
          return statuDate.isValid() && statuDate.isSame(inputDate, 'day');
        });

        return {
          attendanceId: attendance._id,
          sessionId: attendance.session?._id || null,
          blocName: attendance.bloc?.name || 'Unknown Bloc',
          salleName: attendance.salle?.name || 'Unknown Salle',
          status: statusForDate.length > 0 ? statusForDate : undefined,
          sessionDetails: attendance.session
            ? {
              startTime: attendance.session.startTime,
              endTime: attendance.session.endTime,
              day: attendance.session.day,
              subjectName: attendance.session.subject?.name || 'Unknown Subject',
              instructorName: attendance.session.instructor
                ? `${attendance.session.instructor.firstName} ${attendance.session.instructor.lastName}`
                : 'Unknown Instructor',
              className: attendance.session.class?.name || 'Unknown Class',
            }
            : null,
        };
      });

      return res.status(200).json(finalAttendance);
    } catch (error) {
      console.error('Error in createOrUpdate:', error);
      return res.status(500).json({ message: 'Error processing session.', error });
    }
  }

  async updateAttendanceSpecificStatus(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const { attendanceId, statusId } = req.params;
      const { presence, validate, exactTime } = req.body;

      // Find the attendance record by its ID
      const attendance = await this.attendanceModel.findById(attendanceId);

      if (!attendance) {
        return res.status(404).json({
          message: 'Attendance record not found',
        });
      }

      // const status = attendance.status.id(statusId);
      const status = attendance.status.find((s) => s._id.equals(statusId));

      if (!status) {
        return res.status(404).json({
          message: 'Status not found',
        });
      }

      if (presence) status.presence = presence;
      if (validate) status.validate = validate;

      status.exactTime = exactTime;

      await attendance.save();

      return res.status(200).json({
        message: 'Attendance status updated successfully',
        attendance,
      });
    } catch (error) {
      console.error('Error in createOrUpdate:', error);
      return res.status(500).json({ message: 'Error processing session.', error });
    }
  }
  async updateAttendance(req: Request, res: Response): Promise<Response> {
    try {
      const { attendanceId } = req.params;
      const { status } = req.body;

      const attendance = await this.attendanceModel.findById(attendanceId);

      if (!attendance) {
        return res.status(404).json({
          message: 'Attendance record not found',
        });
      }

      const newStatus: any = {
        presence: status.presence,
        exactTime: status.exactTime,
      };

      attendance.status.push(newStatus);

      await attendance.save();

      return res.status(200).json({
        message: 'Attendance updated successfully',
        attendance,
      });
    } catch (error) {
      console.error('Error in createOrUpdate:', error);
      return res.status(500).json({ message: 'Error processing session.', error });
    }
  }
  async getInstructorSessions(req: Request, res: Response): Promise<Response> {
    try {
      const { mainPlaning, classeId, instructorId, date } = req.query;

      if (!date) {
        return res.status(400).json({ message: 'Date is required' });
      }

      const dayOfWeek = moment(date as string).format('dddd');

      const attendanceRecords = await this.attendanceModel
        .find({ mainPlaning })
        .populate('session', '_id instructor day');

      const validSessions = attendanceRecords.filter((record) => {
        return (
          record.session &&
          record.session.instructor.toString() === instructorId &&
          record.session.day === dayOfWeek
        );
      });

      const sessionIds = validSessions.map((record) => record.session!._id);
      const attendanceMap: { [key: string]: Types.ObjectId } = validSessions.reduce(
        (map: { [key: string]: Types.ObjectId }, record) => {
          if (record.session) {
            map[record.session._id ? record.session._id.toString() : ''] =
              record._id;
          }
          return map;
        },
        {},
      );

      const sessions = await this.sessionModel
        .find({
          _id: { $in: sessionIds },
          class: classeId,
          instructor: instructorId,
        })
        .populate([
          { path: 'timetable', select: 'name' },
          { path: 'subject', select: 'name' },
          { path: 'room', select: 'name' },
          { path: 'subjectType', select: 'type' },
        ]);

      console.log('Sessions found:', sessions.length);

      const response = sessions.map((session) => ({
        ...session.toObject(),
        attendanceInstructorId: attendanceMap[session._id.toString()],
      }));

      return res.status(200).json(response);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      return res.status(500).json({ message: 'Internal server error', error });
    }
  }
}

export default SessionService;
