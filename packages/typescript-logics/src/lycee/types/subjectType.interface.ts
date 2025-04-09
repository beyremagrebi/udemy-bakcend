import { Document, Types } from "mongoose";
export interface ISubjectType  extends Document {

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
