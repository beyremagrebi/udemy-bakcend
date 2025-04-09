declare module 'square/Lycee/models/PlanDetude/SubjectType' {
  import { Document, Schema, Model, Types } from 'mongoose';
  interface SubjectTypeLycee extends Document {
    type: { type: String },
    numberOfSessions: { type: Number, default: 1 },
    totalNumberOfSessions: { type: Number, default: 1 },
    timePreference: { type: String, enum: ["morning", "afternoon", null], default: null },
    hasPerFortnightSessions: { type: Boolean, default: null },
    hasSuccessiveSessions: { type: Boolean, default: null },
    bloc:  Types.ObjectId;
    salles:  Types.ObjectId;
    subject: Types.ObjectId;
    profs:  Types.ObjectId;
  }
  const SubjectTypeLyceeSchema: Schema<SubjectTypeLycee>;
  const SubjectTypeLyceeModel: Model<SubjectTypeLycee> = mongoose.model('SubjectTypeLycee', SubjectTypeLyceeSchema);
  export { SubjectTypeLycee, SubjectTypeLyceeSchema, SubjectTypeLyceeModel };
}

declare module 'square/college/models/PlanDetude/SubjectType' {
  import { Document, Schema, Model, Types } from 'mongoose';
  interface SubjectTypeCollege extends Document {
    type: { type: String },
    numberOfSessions: { type: Number, default: 1 },
    totalNumberOfSessions: { type: Number, default: 1 },
    timePreference: { type: String, enum: ["morning", "afternoon", null], default: null },
    hasPerFortnightSessions: { type: Boolean, default: null },
    hasSuccessiveSessions: { type: Boolean, default: null },
    bloc:  Types.ObjectId;
    salles:  Types.ObjectId;
    subject: Types.ObjectId;
    profs:  Types.ObjectId;
  }
  const SubjectTypeCollegeSchema: Schema<SubjectTypeCollege>;
  const SubjectTypeCollegeModel: Model<SubjectTypeCollege> = mongoose.model('SubjectTypeCollege', SubjectTypeCollegeSchema);
  export { SubjectTypeCollege, SubjectTypeCollegeSchema, SubjectTypeCollegeModel };
}
