import { Document, Types } from "mongoose";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export interface ISubjectType  extends Document {
    requiredRoomType: any;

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
