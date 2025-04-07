import { Schema, model, Types, Document, CallbackError } from "mongoose";
import { ISession } from "../types/session.interface";
import { TimetableModel } from "./timetable.model";

// Define session schema
const sessionSchema = new Schema<ISession>(
  {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    day: { type: String, enum: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"] },
    isPerFortnight: { type: Boolean, default: false },
    week: { type: String, enum: ["A", "B", null] },
    color: { type: String, enum: ["success", "info", "warning", "danger"] },
    timetable: { type: Schema.Types.ObjectId, ref: "TimetableLycee" },
    subject: { type: Schema.Types.ObjectId, ref: "SubjectLycee" },
    subjectType: { type: Schema.Types.ObjectId, ref: "SubjectType" },
    instructor: { type: Schema.Types.ObjectId, ref: "User" },
    room: { type: Schema.Types.ObjectId, ref: "SalleLycee" }, 
    mainPlaning: { type: Schema.Types.ObjectId, ref: "MainPlannigLycee" }, 
    class: { type: Schema.Types.ObjectId, ref: "ClasseLycee" },
    duree: { type: String },
  },
  { timestamps: true }
);

// Post insert middleware: update timetable with session list after insert
sessionSchema.post("insertMany", async function (docs: ISession[], next: (err?: CallbackError) => void) {
  try {
    const timetableIds = [...new Set(docs.map((doc) => doc.timetable.toString()))];
    const sessionsByTimetable: Record<string, Types.ObjectId[]> = {};

    timetableIds.forEach((id) => {
      sessionsByTimetable[id] = [];
    });

    for (const doc of docs) {
      sessionsByTimetable[doc.timetable.toString()].push(doc._id as Types.ObjectId);
    }

    const bulkOps = timetableIds.map((timetableId) => ({
      updateOne: {
        filter: { _id: new Types.ObjectId(timetableId) },
        update: { sessions: sessionsByTimetable[timetableId] },
      },
    }));

    await TimetableModel.bulkWrite(bulkOps);
    next();
  } catch (error) {
    console.error(error);
    next(error as CallbackError);
  }
});

// Create and export model
export const SessionModel = model<ISession >("SessionLycee", sessionSchema, "l-sessions");
