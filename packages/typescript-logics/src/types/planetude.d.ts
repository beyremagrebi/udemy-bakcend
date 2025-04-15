import { ISalleLycee } from 'square/lycee/models/PlanDetude/parametre/Salle';




declare module 'square/lycee/models/PlanDetude/periode' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base Teaching schema interface
    interface PeriodeLycee extends Document {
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
    const PeriodeLyceeSchema: Schema<PeriodeLycee>;


    const PeriodeLyceeModel: Model<PeriodeLycee>;

    export { PeriodeLycee, PeriodeLyceeSchema, PeriodeLyceeModel };

}




