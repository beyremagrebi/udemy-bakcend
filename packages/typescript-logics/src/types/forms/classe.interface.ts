export interface IClasseForm {
    name: string;
    parcour: string;
    periode: string;
    abilityMaximum: number;
    scholarityConfigId: string;
    teachings: ITeachingForm[];
    groupNumber: number;
    avaibility: string[];
    level: string;
    section: string;
}

export interface ITeachingForm {
    subjectType: string;
    instructor: string;
}