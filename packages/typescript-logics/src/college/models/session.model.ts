import { Schema, model, Types, CallbackError, models } from "mongoose";
import { DayEnum } from "./timetable.config.model";
import { ISessionCollege } from "../types/session.interface";

// Define session schema
const sessionSchema = new Schema<ISessionCollege>(
  {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    day: { type: String, enum: Object.values(DayEnum), required: true },
    isPerFortnight: { type: Boolean, default: false },
    week: { type: String},
    color: { type: String, enum: ["success", "info", "warning", "danger"] },
    timetable: { type: Schema.Types.ObjectId, ref: "TimetableLycee", required: true },
    subject: { type: Schema.Types.ObjectId, ref: "SubjectLycee" },
    subjectType: { type: Schema.Types.ObjectId, ref: "SubjectTypeLycee" },
    instructor: { type: Schema.Types.ObjectId, ref: "User" },
    room: { type: Schema.Types.ObjectId, ref: "SalleLycee" },
    mainPlaning: { type: Schema.Types.ObjectId, ref: "MainPlannigLycee" },
    class: { type: Schema.Types.ObjectId, ref: "ClasseLycee" },
    duree: { type: String },
  },
  { timestamps: true }
);

// Middleware for insertMany
// sessionSchema.post("insertMany", async function (
//   docs: Session[],
//   next: (err?: CallbackError) => void
// ) {
//   try {
//     const timetableIds = [...new Set(docs.map(doc => doc.timetable.toString()))];

//     const sessionsByTimetable: Record<string, Types.ObjectId[]> = {};

//     for (const id of timetableIds) {
//       sessionsByTimetable[id] = [];
//     }

//     for (const doc of docs) {
//       const timetableId = doc.timetable.toString();
//       sessionsByTimetable[timetableId].push(doc._id as Types.ObjectId);
//     }

//     const bulkOps = timetableIds.map(timetableId => ({
//       updateOne: {
//         filter: { _id: new Types.ObjectId(timetableId) },
//         update: {
//           $addToSet: {
//             sessions: { $each: sessionsByTimetable[timetableId] },
//           },
//         } as any, 
//       },
//     }));
    
//     await TimetableModel.bulkWrite(bulkOps);
//     next();
//   } catch (error) {
//     console.error(error);
//     next(error as CallbackError);
//   }
// });

// Export model
export const SessionModelCollege =models.SessionLycee || model<ISessionCollege>("SessionCollege", sessionSchema, "C-sessions");