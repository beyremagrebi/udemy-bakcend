import { Schema, model, Types, Document } from "mongoose";
import { ISharedSubjectCollege } from "../types/sharedSubject.interface";



const sharedSubjectLyceeSchema = new Schema<ISharedSubjectCollege>(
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

const SharedSubjectCollege = model<ISharedSubjectCollege>(
  "SharedSubjectCollege",
  sharedSubjectLyceeSchema,
  "C-Shared-subjects"
);

export default SharedSubjectCollege;
