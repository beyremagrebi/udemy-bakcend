import { Schema, model, Types, Document } from "mongoose";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
interface ISharedSubjectLycee extends Document {
  originalSubject: Types.ObjectId;
  name: string;
  instructor: Types.ObjectId;
  scholarityConfigId: Types.ObjectId;
  sharedWithClasses: Types.ObjectId[];
  isPaid: boolean;
  price: number;
  studentsPais: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const sharedSubjectLyceeSchema = new Schema<ISharedSubjectLycee>(
  {
    originalSubject: { type: Schema.Types.ObjectId, ref: "SubjectFaculty" },
    name: { type: String, required: true },
    instructor: { type: Schema.Types.ObjectId, ref: "User" },
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    sharedWithClasses: [{ type: Schema.Types.ObjectId, ref: "ClasseFaculty" }],
    isPaid: { type: Boolean, default: false },
    price: { type: Number, default: 1 },
    studentsPais: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const SharedSubject = model<ISharedSubjectLycee>(
  "SharedSubjectLycee",
  sharedSubjectLyceeSchema,
  "sharedSubjectLycee"
);

export default SharedSubject;
