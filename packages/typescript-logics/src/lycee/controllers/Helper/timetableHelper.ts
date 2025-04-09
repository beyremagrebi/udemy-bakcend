import { Request, Response } from 'express';
import { Timetable } from '../../types/timetable.interface';
import { Session } from '../../types/session.interface';
import { MainPlanning as IMainPlanning } from '../../types/mainplanning.interface';
import { SessionModel } from '../../models/session.model';
import { getSubjectTypeModel } from '../../../square/models/subjecttype.model';
import { ISalleLycee } from 'square/lycee/models/PlanDetude/parametre/Salle';

interface TimetableConfig {
  morning: { startTime: string, endTime: string };
  afternoon: { startTime: string, endTime: string };
  sessionDurationInMin: number;
  pauseList: { start: string; end: string }[];
}

interface WorkingDay {
  morning: boolean;
  afternoon: boolean;
}


export async function checkSessionAvailability (res: Response, session: any): Promise<boolean> {
  try {
    const sessions = await SessionModel.find({ _id: { $ne: session?._id } })
      .populate('room instructor'); // Only populate when necessary

    // Check if room is busy
    const roomIsBusy = sessions.some(
      (s) =>
        s?.room?._id.toString() === session?.room?._id.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime
    );

    if (roomIsBusy) {
      res.status(400).json({ message: 'The chosen room is not available at this time' });
      return false;
    }

    // Check if instructor is busy
    const instructorIsBusy = sessions.some(
      (s) =>
        s?.instructor?._id.toString() === session?.instructor?._id.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime
    );

    if (instructorIsBusy) {
      res.status(400).json({ message: 'The chosen instructor is not available at this time' });
      return false;
    }

    return true;
  } catch (Errors) {

    res.status(500).json({ message: `An Error occurred while checking availability` });
    return false;
  }
}

export function calculateDayTimeSlots(workingDay: WorkingDay, timetableConfig: TimetableConfig): any[] {
  const timePlanning = {
    morning: timetableConfig.morning,
    afternoon: timetableConfig.afternoon,
  };
  const sessionDurationInMin = timetableConfig.sessionDurationInMin;
  const pauseList = timetableConfig.pauseList;

  const times: { start: string; end: string }[] = [];

  const workingStartTime = workingDay.morning ? timePlanning.morning.startTime : timePlanning.afternoon.startTime;
  const workingEndTime = workingDay.afternoon ? timePlanning.afternoon.endTime : timePlanning.morning.endTime;

  let startTime = parseTime(workingStartTime);
  const endTime = parseTime(workingEndTime);

  while (startTime + sessionDurationInMin <= endTime) {
    let sessionEndTime = startTime + sessionDurationInMin;

    // Check if the current session time overlaps with a pause
    if (isDuringPause(pauseList, startTime, sessionEndTime)) {
      for (const pause of pauseList) {
        const pauseStart = parseTime(pause.start);
        const pauseEnd = parseTime(pause.end);
        if (startTime < pauseEnd && sessionEndTime > pauseStart) {
          startTime = pauseEnd; // Skip the pause time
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


// Utility: Format minutes into hh:mm
export function formatTime(inputMinutes: number): string {
  const hours = Math.floor(inputMinutes / 60);
  const minutes = inputMinutes % 60;
  return `${hours}:${minutes < 10 ? '0' : ''}${minutes}`;
}

// Utility: Check if time range overlaps with a pause
export function isDuringPause(pauseList: { start: string; end: string }[], startTime: number, endTime: number): boolean {
  return pauseList.some((pause) => {
    const pauseStart = parseTime(pause.start);
    const pauseEnd = parseTime(pause.end);
    return startTime < pauseEnd && endTime > pauseStart;
  });
}

// Utility: Parse hh:mm string into minutes
export function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// ✅ Fixed: Get available rooms from timetables
export async function getAvailableRooms(timetableList: Timetable[]): Promise<string[]> {
  const salleList: string[] = [];  // Now it's a string array

  for (const timetableOne of timetableList) {
    for (const teaching of timetableOne.class.teachings) {

      const subjectType = await getSubjectTypeModel('lycee').findById(teaching.subjectType.id);
      if (subjectType && subjectType.salles) {
        // Assuming each SalleLycee has a 'name' property that is a string
        salleList.push(...subjectType.salles.map(salle => salle.name));  // Extract the name property
      }
    }
  }

  return salleList;
}

// ✅ Fixed: Async declaration and proper typing
export async function processGeneratedSessions(sessions: Session[], savedMainPlanning: IMainPlanning) {
  const sessionList = await SessionModel.insertMany(
    sessions.map((session) => ({
      ...session,
      mainPlaning: savedMainPlanning._id,
    }))
  );

  for (const session of sessionList) {
    const sessionFind = await SessionModel.findById(session._id).populate('room');

    // Optional attendance logic
    // if (sessionFind && sessionFind.room) {
    //   const attendance = new AttendanceInstructor({
    //     session: sessionFind._id,
    //     bloc: sessionFind.room.bloc,
    //     salle: sessionFind.room._id,
    //     status: [],
    //     mainPlaning: savedMainPlanning._id,
    //   });
    //   await attendance.save();
    // }
  }

}