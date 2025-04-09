import { ISalleLycee } from 'square/lycee/models/PlanDetude/parametre/Salle';

declare module 'square/lycee/models/PlanDetude/subjecttype' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base Teaching schema interface
    interface ISubjectLycee extends Document {
        type?: string;
        numberOfSessions: number;
        totalNumberOfSessions: number;
        timePreference: 'morning' | 'afternoon' | null;
        hasPerFortnightSessions: boolean | null;
        hasSuccessiveSessions: boolean | null;
        bloc?: Types.ObjectId;
        salles?: ISalleLycee[];
        subject: Types.ObjectId;
        profs?: Types.ObjectId[];
      }
    const SubjectLyceeSchema: Schema<ISubjectLycee>;


    const SubjectLyceeModel: Model<ISubjectLycee>;

    export { ISubjectLycee, SubjectLyceeSchema, SubjectLyceeModel };

}