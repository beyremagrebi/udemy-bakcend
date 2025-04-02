// import { Response } from "express";
// import { Document } from "mongoose";
// // import SessionModel from "../models/timetable/Session";

// interface ITimetableConfig {
//   morning?: { startTime: string; endTime: string };
//   afternoon?: { startTime: string; endTime: string };
//   sessionDurationInMin: number;
//   pauseList: { start: string; end: string }[];
// }

// interface ISession extends Document {
//   _id: string;
//   room: { _id: string };
//   instructor: { _id: string };
//   day: string;
//   startTime: string;
//   endTime: string;
// }

// export const checkSessionAvailability = async (
//   res: Response,
//   session: ISession
// ): Promise<boolean> => {
//   const sessions = await SessionModel.find({ _id: { $ne: session?._id } })
//     .populate("room instructor")
//     .exec();

//   const roomIsBusy = sessions.some(
//     (s) =>
//       s.room._id.toString() === session.room._id.toString() &&
//       s.day === session.day &&
//       s.startTime === session.startTime &&
//       s.endTime === session.endTime
//   );

//   if (roomIsBusy) {
//     res.status(400).json({ message: "The chosen room is not available at this time" });
//     return false;
//   }

//   const instructorIsBusy = sessions.some(
//     (s) =>
//       s.instructor._id.toString() === session.instructor._id.toString() &&
//       s.day === session.day &&
//       s.startTime === session.startTime &&
//       s.endTime === session.endTime
//   );

//   if (instructorIsBusy) {
//     res.status(400).json({ message: "The chosen instructor is not available at this time" });
//     return false;
//   }

//   return true;
// };

// export const calculateDayTimeSlots = (
//   workingDay: { morning?: boolean; afternoon?: boolean },
//   timetableConfig: ITimetableConfig
// ): { start: string; end: string }[] => {
//   const timePlanning = {
//     morning: timetableConfig?.morning,
//     afternoon: timetableConfig?.afternoon,
//   };
//   const sessionDurationInMin = timetableConfig.sessionDurationInMin;
//   const pauseList = timetableConfig.pauseList;

//   let times: { start: string; end: string }[] = [];

//   const workingStartTime = workingDay?.morning
//     ? timePlanning.morning?.startTime
//     : timePlanning.afternoon?.startTime;
//   const workingEndTime = workingDay?.afternoon
//     ? timePlanning.afternoon?.endTime
//     : timePlanning.morning?.endTime;

//   if (!workingStartTime || !workingEndTime) return times;

//   let startTime = parseTime(workingStartTime);
//   const endTime = parseTime(workingEndTime);

//   while (startTime + sessionDurationInMin <= endTime) {
//     let sessionEndTime = startTime + sessionDurationInMin;

//     if (isDuringPause(pauseList, startTime, sessionEndTime)) {
//       for (const pause of pauseList) {
//         const pauseStart = parseTime(pause.start);
//         const pauseEnd = parseTime(pause.end);
//         if (startTime < pauseEnd && sessionEndTime > pauseStart) {
//           startTime = pauseEnd;
//           sessionEndTime = startTime + sessionDurationInMin;
//           break;
//         }
//       }
//     } else {
//       times.push({ start: formatTime(startTime), end: formatTime(sessionEndTime) });
//       startTime = sessionEndTime;
//     }
//   }

//   return times;
// };

// const formatTime = (inputMinutes: number): string => {
//   const hours = Math.floor(inputMinutes / 60);
//   const minutes = inputMinutes % 60;
//   return `${hours}:${minutes < 10 ? "0" : ""}${minutes}`;
// };

// const isDuringPause = (
//   pauseList: { start: string; end: string }[],
//   startTime: number,
//   endTime: number
// ): boolean => {
//   return pauseList.some((pause) => {
//     const pauseStart = parseTime(pause.start);
//     const pauseEnd = parseTime(pause.end);
//     return startTime < pauseEnd && endTime > pauseStart;
//   });
// };

// const parseTime = (timeStr: string): number => {
//   const [hours, minutes] = timeStr.split(":" ).map(Number);
//   return hours * 60 + minutes;
// };
