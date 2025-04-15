import { ClasseModelType } from "../services/types/classe.service.types";
import mongoose, { Model } from "mongoose";
import { UserDocument } from "../square/models/user.model";

export class ClasseDetailsHelper<T extends string> {
    private readonly classeModel: Model<ClasseModelType<T>>;
    private readonly userModel: Model<UserDocument>;

    constructor(classeModel: Model<ClasseModelType<T>>, userModel: () => Model<UserDocument>) {
        this.classeModel = classeModel;
        this.userModel = userModel();
    }

    // PRIVATE METHODS
    private async getClasseById(classeId: string) {
        return this.classeModel.findById(classeId);
    }

    private async getStudentsByIds(studentIds: string[]) {
        const students = await this.userModel.find({ _id: { $in: studentIds } });
        return new Map(students.map(student => [student._id.toString(), student]));
    }

    private findStudentsToModify(classe: ClasseModelType<T>, studentsToAdd: string[], studentsToDelete: string[]) {
        const studentsInClasse = new Set(classe.students.map(id => id.toString()));

        const studentsToActuallyAdd = studentsToAdd.filter(id => !studentsInClasse.has(id));
        const studentsToActuallyDelete = studentsToDelete.filter(id => studentsInClasse.has(id));

        return { studentsToActuallyAdd, studentsToActuallyDelete };
    }

    private async updateStudentsClasses(studentMap: Map<string, UserDocument>, classeId: string, studentsToActuallyAdd: string[], studentsToActuallyDelete: string[]) {
        const studentUpdates = Array.from(studentMap.values()).map(student => {
            if (studentsToActuallyAdd.includes(student._id.toString())) {
                student.classes.push(new mongoose.Types.ObjectId(classeId));
            }
            if (studentsToActuallyDelete.includes(student._id.toString())) {
                student.classes = student.classes.filter(classeRef => !classeRef.equals(classeId));
            }

            return { updateOne: { filter: { _id: student._id }, update: { classes: student.classes } } };
        });

        await this.userModel.bulkWrite(studentUpdates);
    }

    public async updateStudentInClasse(classeId: string, studentsToAdd: string[], studentsToDelete: string[]): Promise<{ message?: string; success: boolean }> {
        try {
            console.log(classeId);
            const classe = await this.getClasseById(classeId);
            console.log("Classe found:", classe);
            if (!classe) return { success: false, message: "Classe not found" };

            const studentIds = [...studentsToAdd, ...studentsToDelete];
            const studentMap = await this.getStudentsByIds(studentIds);

            const missingStudents = studentIds.filter(id => !studentMap.has(id));
            if (missingStudents.length) {
                return { success: false, message: `Students not found: ${missingStudents.join(", ")}` };
            }

            const { studentsToActuallyAdd, studentsToActuallyDelete } = this.findStudentsToModify(
                classe,
                studentsToAdd,
                studentsToDelete
            );

            // Update classe's students list
            classe.students = [
                ...classe.students,
                ...studentsToActuallyAdd.map(id => new mongoose.Types.ObjectId(id))
            ].filter(id => !studentsToActuallyDelete.includes(id.toString()));

            await Promise.all([
                classe.save(),
                this.updateStudentsClasses(studentMap, classeId, studentsToActuallyAdd, studentsToActuallyDelete)
            ]);

            return { success: true, message: "Students updated in classe successfully" };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }
}
