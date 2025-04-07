import { Request, Response } from 'express';
import { SessionModel } from "../../models/session.model"; // Adjust import according to your folder structure
import { SubjectTypeLyceeModel } from 'square/College/models/PlanDetude/parametre/subjecttype';


interface TimetableConfig {
  morning: { startTime: string, endTime: string };
  afternoon: { startTime: string, endTime: string };
  sessionDurationInMin: number;
  pauseList: { start: string, end: string }[];
}

interface WorkingDay {
  morning: boolean;
  afternoon: boolean;
}

export class TimetableGenerator {

  // Function to check availability of the room and instructor for a session
  public static async checkSessionAvailability(res: Response, session: any): Promise<boolean> {
    try {

      const sessions = await SessionModel.find({ _id: { $ne: session?._id } }).populate('room instructor');
      
      const roomIsBusy = sessions.some(s =>
        s?.room?._id.toString() === session?.room?._id.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime
      );

      if (roomIsBusy) {
        res.status(400).json({ message: "The chosen room is not available at this time" });
        return false;
      }

      const instructorIsBusy = sessions.some(s =>
        s?.instructor?._id.toString() === session?.instructor?._id.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime
      );

      if (instructorIsBusy) {
        res.status(400).json({ message: "The chosen instructor is not available at this time" });
        return false;
      }

      return true;

    } catch (error) {
      console.error("Error checking session availability:", error);
      res.status(500).json({ message: "An error occurred while checking availability" });
      return false;
    }
  }

  // Function to calculate time slots for a working day based on timetable configuration
  public static calculateDayTimeSlots(workingDay: WorkingDay, timetableConfig: TimetableConfig): any[] {
    const timePlanning = {
      morning: timetableConfig?.morning,
      afternoon: timetableConfig?.afternoon,
    };
    const sessionDurationInMin = timetableConfig.sessionDurationInMin;
    const pauseList = timetableConfig.pauseList;

    const times = [];

    const workingStartTime = workingDay?.morning ? timePlanning.morning.startTime : timePlanning.afternoon.startTime;
    const workingEndTime = workingDay?.afternoon ? timePlanning.afternoon.endTime : timePlanning.morning.endTime;

    // Ensure valid times are parsed
    let startTime = parseTime(workingStartTime);
    const endTime = parseTime(workingEndTime);

    while (startTime + sessionDurationInMin <= endTime) {
      let sessionEndTime = startTime + sessionDurationInMin;

      // Check if the session overlaps with any pause
      if (isDuringPause(pauseList, startTime, sessionEndTime)) {
        // Find the next possible start time after the pause
        for (const pause of pauseList) {
          const pauseStart = parseTime(pause.start);
          const pauseEnd = parseTime(pause.end);
          if (startTime < pauseEnd && sessionEndTime > pauseStart) {
            startTime = pauseEnd;
            sessionEndTime = startTime + sessionDurationInMin;
            break;
          }
        }
      } else {
        times.push({
          start: formatTime(startTime),
          end: formatTime(sessionEndTime),
        });
        startTime = sessionEndTime;
      }
    }

    return times;
  }
}
export function formatTime(inputMinutes: number): string {
    const hours = Math.floor(inputMinutes / 60);
    const minutes = inputMinutes % 60;
    return `${hours}:${minutes < 10 ? "0" : ""}${minutes}`;
  }
  
  // Helper function to check if a session time overlaps with any pause
  export function isDuringPause(pauseList: { start: string, end: string }[], startTime: number, endTime: number): boolean {
    return pauseList.some(pause => {
      const pauseStart = parseTime(pause.start);
      const pauseEnd = parseTime(pause.end);
      return (startTime < pauseEnd && endTime > pauseStart);
    });
  }
  
  // Helper function to parse time string (hh:mm) into minutes
  export function parseTime(timeStr: string): number {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  }
  export async function getAvailableRooms(timetableList) {
    const salleList = [];
    for (const timetableOne of timetableList) {
      for (const sousPeriode of timetableOne.class.sousPeriodes) {
        for (const teaching of sousPeriode.teachings) {
          const subjectType = await SubjectTypeLyceeModel.findById(teaching.subjectType);
          if (subjectType && subjectType.salles) {
            salleList.push(...subjectType.salles);
          }
        }
      }
    }
    console.log("salleList", salleList);
    return salleList;
  }
  export function processGeneratedSessions(sessions, savedMainPlanning) {
    const sessionList = await Session.insertMany(
      sessions.map(session => ({
        ...session,
        mainPlaning: savedMainPlanning._id,
      }))
    );
  
    for (const session of sessionList) {
      const sessionFind = await Session.findById(session._id).populate("room");
  
      if (sessionFind && sessionFind.room) {
        const attendance = new AttendanceInstructor({
          session: sessionFind._id,
          bloc: sessionFind.room.bloc,
          salle: sessionFind.room._id,
          status: [],
          mainPlaning: savedMainPlanning._id,
        });
        await attendance.save();
      }
    }
  }
  
  
  


