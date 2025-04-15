declare module 'square/lycee/models/PlanDetude/SubjectType' {
    import { Document, Schema, Model, Types } from 'mongoose';
  
    // Base Teaching schema interface
    interface SubjectTypeLyceee extends Document {
      id: Types.ObjectId;
      type?: string;
      numberOfSessions: number;
      totalNumberOfSessions: number;
      timePreference: 'morning' | 'afternoon' | null;
      hasPerFortnightSessions: boolean | null;
      hasSuccessiveSessions: boolean | null;
      bloc?: Types.ObjectId;
      salles?: Types.ObjectId;
      subject: Types.ObjectId;
      profs?: Types.ObjectId[];
    }
  
    // Schema definition for the SubjectTypeLycee
    const SubjecttypeLyceeSchema: Schema<SubjectTypeLyceee>;
  
    // Model for SubjectTypeLycee
    const SubjectTypeLyceeModel: Model<SubjectTypeLyceee>;
  
    export { SubjectTypeLyceee, SubjecttypeLyceeSchema, SubjectTypeLyceeModel };
  }