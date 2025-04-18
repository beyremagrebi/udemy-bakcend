import { Request, Response } from 'express';
import { SalleLycee, ITimetableLycee } from '../../types/timetable.interface';
import {IMainPlanningLycee } from '../../types/mainplanning.interface';
import { SessionModelLycee } from '../../models/session.model';
import { TimetableConfigGlolbal } from '../../../types/timetableConfig';
import { ISessionLycee } from '../../types/session.interface';


interface WorkingDay {
  morning: boolean;
  afternoon: boolean;
}


export async function checkSessionAvailability(session: any): Promise<{ roomBusy: boolean; instructorBusy: boolean }> {
  try {
    const sessions = await SessionModelLycee.find({ _id: { $ne: session?._id }, mainPlaning: session?.mainPlaning });

    const roomBusy = sessions.some(
      (s) =>
        s?.room?.toString() === session?.room?.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime
    );

    const instructorBusy = sessions.some(
      (s) =>
        s?.instructor?.toString() === session?.instructor?.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime
    );

    return { roomBusy, instructorBusy };
  } catch (error) {
    console.error("Error during session availability check:", error);
    throw new Error("Availability check failed");
  }
}


export function calculateDayTimeSlots(workingDay: WorkingDay, timetableConfig: TimetableConfigGlolbal): any[] {
  const timePlanning = {
    morning: timetableConfig.morning,
    afternoon: timetableConfig.afternoon,
  };
  const sessionDurationInMin = timetableConfig.sessionDurationInMin;
  const pauseList = timetableConfig.pauseList;

  const times: { start: string; end: string }[] = [];

  const workingStartTime = workingDay.morning ? timePlanning.morning.startTime : timePlanning.afternoon?.startTime;
  const workingEndTime = workingDay.morning ? timePlanning.morning.endTime : timePlanning.afternoon?.endTime;

  let startTime = parseTime(workingStartTime as string);
  let endTime = parseTime(workingEndTime as string);

  while (startTime + sessionDurationInMin <= endTime) {
    let sessionEndTime = startTime + sessionDurationInMin;

    // Check if the current session time overlaps with a pause
    if (pauseList && isDuringPause(pauseList, startTime, sessionEndTime)) {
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
export function isDuringPause(
  pauseList: { start: string; end: string }[],
  startTime: number,
  endTime: number
): boolean {
  return pauseList.some((pause) => {
    const pauseStart = parseTime(pause.start);
    const pauseEnd = parseTime(pause.end);
    return startTime < pauseEnd && endTime > pauseStart;
  });
}

// Utility: Parse hh:mm string into minutes
export function parseTime(timeStr: string): number {
  if (typeof timeStr !== 'string' || !timeStr.includes(':')) {
    throw new Error('Invalid time format, expected HH:MM');
  }

  const [hours, minutes] = timeStr.split(':').map(Number);

  if (isNaN(hours) || isNaN(minutes)) {
    throw new Error('Invalid time values, hours or minutes are not numbers');
  }

  return hours * 60 + minutes;
}

// ✅ Fixed: Get available rooms from timetables
export async function getAvailableRooms(timetableList: ITimetableLycee[]): Promise<SalleLycee[]> {
  const salleList: SalleLycee[] = [];
  
  for (const timetableOne of timetableList) {
  
    // Loop through all the teachings in the class
    for (const teaching of timetableOne.class.teachings) {
  
      // Ensure we have a valid subjectType._id
      if (teaching.subjectType && teaching.subjectType._id) {
        
        const subjectType = teaching.subjectType
        
        
        // If subjectType is found and it has a 'salles' property, add them to salleList
        if (subjectType && subjectType.salles) {
          // Assuming subjectType.salles is an array of ObjectId or SalleLycee objects
          salleList.push(...subjectType.salles);
        } 
      } 
    }
  }

  console.log("salleList", salleList);
  return salleList;
}

// ✅ Fixed: Async declaration and proper typing
export async function processGeneratedSessions(sessions: ISessionLycee[], savedMainPlanning: IMainPlanningLycee) {
  console.log("sessions",sessions)
  const sessionList = await SessionModelLycee.insertMany(
    sessions.map((session) => ({
      ...session,
      mainPlaning: savedMainPlanning._id,
    }))
  );
  console.log("sessionList",sessionList)
  for (const session of sessionList) {
    const sessionFind = await SessionModelLycee.findById(session._id).populate('room');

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