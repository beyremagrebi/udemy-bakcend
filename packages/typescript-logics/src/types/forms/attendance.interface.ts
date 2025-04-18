export interface IAttendanceForm {
    instructor?: string;
    classeId?: string;
    subjectId?: string;
    sessionDate?: string;
    startDate?: string;
    endDate?: string;
    students?: {
      student?: string;
      presence?: "present" | "absent";
      elimination?: boolean;
    }[];
    scholarityConfigId?: string;
  }