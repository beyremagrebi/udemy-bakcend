/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export interface ISubjectType {
    type: string;
    numberOfSessions: number;
    totalNumberOfSessions: number;
    timePreference: "morning" | "afternoon" | null;
    hasPerFortnightSessions: boolean | null;
    hasSuccessiveSessions: boolean | null;
    bloc: string;
    salles: string[];
    subject: string;
    profs: string[];

}
