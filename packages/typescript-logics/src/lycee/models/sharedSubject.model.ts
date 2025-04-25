import { Schema, model, Types, Document, models } from "mongoose";
import { ISharedSubjectLycee } from "../types/sharedSubject.interface";



const sharedSubjectSchema = new Schema<ISharedSubjectLycee>(
  {
    originalSubject: { type: Schema.Types.ObjectId, ref: "SubjectLycee" },
    name: { type: String, required: true },
    instructor: { type: Schema.Types.ObjectId, ref: "User" },
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    sharedWithClasses: [{ type: Schema.Types.ObjectId, ref: "ClasseLycee" }],
    isPaid: { type: Boolean, default: false },
    price: { type: Number, default: 1 },
    studentsPais: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const SharedSubjectLycee =models.SessionLycee || model<ISharedSubjectLycee>("SharedSubjectLycee", sharedSubjectSchema, "l-Shared-subjects");
