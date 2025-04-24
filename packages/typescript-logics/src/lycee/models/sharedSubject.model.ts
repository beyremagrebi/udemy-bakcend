import { Schema, model, Types, Document } from "mongoose";
import { ISharedSubjectLycee } from "../types/sharedSubject.interface";



const sharedSubjectLyceeSchema = new Schema<ISharedSubjectLycee>(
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

const SharedSubjectLycee = model<ISharedSubjectLycee>(
  "SharedSubjectLycee",
  sharedSubjectLyceeSchema,
  "l-Shared-subjects"
);

export default SharedSubjectLycee;
