/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
declare module 'square/Lycee/models/PlanDetude/SubjectType' {
  import { Schema, model, Document, Types } from "mongoose";

  interface ISubjectTypeLycee extends Document {
    type: string;
    numberOfSessions: number;
    totalNumberOfSessions: number;
    timePreference: "morning" | "afternoon" | null;
    hasPerFortnightSessions: boolean | null;
    hasSuccessiveSessions: boolean | null;
    bloc: Types.ObjectId;
    salles: Types.ObjectId[];
    subject: Types.ObjectId;
    profs: Types.ObjectId[];
    scholarityConfig: Types.ObjectId;
  }

  const SubjectTypeLyceeSchema = new Schema<ISubjectTypeLycee>(
    {
      type: { type: String, required: true },
      numberOfSessions: { type: Number, default: 1 },
      totalNumberOfSessions: { type: Number, default: 1 },
      timePreference: {
        type: String,
        enum: ["morning", "afternoon", null],
        default: null,
      },
      hasPerFortnightSessions: { type: Boolean, default: null },
      hasSuccessiveSessions: { type: Boolean, default: null },
      bloc: { type: Schema.Types.ObjectId, ref: "BlocLycee" },
      salles: [{ type: Schema.Types.ObjectId, ref: "SalleLycee" }],
      subject: { type: Schema.Types.ObjectId, ref: "SubjectLycee" },
      profs: [{ type: Schema.Types.ObjectId, ref: "User" }],
      scholarityConfig: {
        type: Schema.Types.ObjectId,
        ref: "ScholarityConfigLycee",
        required: true,
      },
    },
    { timestamps: true }
  );

  export const SubjectTypeLycee = model<ISubjectTypeLycee>(
    "SubjectTypeLycee",
    SubjectTypeLyceeSchema,
    "subjecttypelycees"
  );
}

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
declare module 'square/college/models/PlanDetude/SubjectType' {
  import { Document, Schema, Model, Types } from "mongoose";
  import mongoose from "mongoose";

  interface ISubjectTypeCollege extends Document {
    type: string;
    numberOfSessions: number;
    totalNumberOfSessions: number;
    timePreference: "morning" | "afternoon" | null;
    hasPerFortnightSessions: boolean | null;
    hasSuccessiveSessions: boolean | null;
    bloc: Types.ObjectId;
    salles: Types.ObjectId[];
    subject: Types.ObjectId;
    profs: Types.ObjectId[];
  }

  const SubjectTypeCollegeSchema = new Schema<ISubjectTypeCollege>(
    {
      type: { type: String, required: true },
      numberOfSessions: { type: Number, default: 1 },
      totalNumberOfSessions: { type: Number, default: 1 },
      timePreference: {
        type: String,
        enum: ["morning", "afternoon", null],
        default: null,
      },
      hasPerFortnightSessions: { type: Boolean, default: null },
      hasSuccessiveSessions: { type: Boolean, default: null },
      bloc: { type: Schema.Types.ObjectId, ref: "BlocCollege" },
      salles: [{ type: Schema.Types.ObjectId, ref: "SalleCollege" }],
      subject: { type: Schema.Types.ObjectId, ref: "SubjectCollege" },
      profs: [{ type: Schema.Types.ObjectId, ref: "User" }],
    },
    { timestamps: true }
  );

  const SubjectTypeCollegeModel: Model<ISubjectTypeCollege> = mongoose.model(
    "SubjectTypeCollege",
    SubjectTypeCollegeSchema
  );

  export { SubjectTypeCollegeSchema, SubjectTypeCollegeModel };
}
