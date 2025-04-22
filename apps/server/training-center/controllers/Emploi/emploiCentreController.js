const User = require("../../../global/models/User");
const Classe = require("../../models/Classe");
const EmploiCentre = require("../../models/Emploi/Emploi");
const TimeTableCentre = require("../../models/Emploi/TimetableEmploi");
const TimeTableExam = require("../../models/Emploi/TimetableEmploi");
const EmploiCentreHelper = require("./emploiCentreHelper");

class EmploiCentreController {
  constructor() {
    this.helper = new EmploiCentreHelper();
  }

  async createEmploiCentre(data) {
    try {
        this.helper.validateColor(data.color);
        data.duration = this.helper.calculateDuration(data.startTime, data.endTime);
        // Check if class exists
        const existingClass = await Classe.findById(data.class);
        if (!existingClass) {
            throw new Error("The specified class does not exist.");
        }

        // Check if session already exists
        const existingEntry = await EmploiCentre.findOne({
            instructor: data.instructor,
            class: data.class,
            date: data.date,
            $or: [
                { startTime: { $lt: data.endTime }, endTime: { $gt: data.startTime } }
            ]
        });

        if (existingEntry) {
            throw new Error("A timetable entry already exists for this instructor and class on the same date and time.");
        }

        // Save new session
        const emploiCentre = new EmploiCentre(data);

        if (!await this.helper.checkSessionAvailable(emploiCentre)) {
            throw new Error("Session conflict detected.");
        }

        await emploiCentre.save();
        return emploiCentre;
    } catch (error) {
        throw new Error(`Error creating EmploiCentre: ${error.message}`);
    } 
  }

  async updateEmploiCentre(id, data) {
    try {
      if (data.color) this.helper.validateColor(data.color);
      if (data.startTime && data.endTime) {
        data.duration = this.helper.calculateDuration(data.startTime, data.endTime);
      }
      
      const existingEntry = await EmploiCentre.findOne({
        _id: { $ne: id },
        instructor: data.instructor,
        class :data.class,
        startTime: data.startTime,
        endTime: data.endTime,
      });
      
      if (existingEntry) {
        throw new Error("Another timetable entry exists for this instructor on the same date and time.");
      }
      
      const updatedEmploiCentre = await EmploiCentre.findByIdAndUpdate(id, data, { new: true });
      if (!updatedEmploiCentre) {
        throw new Error("EmploiCentre not found for update.");
      }
      
      return updatedEmploiCentre;
    } catch (error) {
      throw new Error(`Error updating EmploiCentre: ${error.message}`);
    }
  }

  async getTimeTableWithClasse(classeId) {
    try {
      const classe = await Classe.findById(classeId);
      if (!classe) throw new Error("classe not found");
      const timeTable = await this.helper.checkClasseHasTimeTable(classe);
      return timeTable;
    } catch (error) {
      throw new Error(`Error updating EmploiCentre: ${error.message}`);
    }
  }

  async deleteEmploiCentre(id) {
    try {
      const deletedEmploiCentre = await EmploiCentre.findByIdAndDelete(id);
      if (!deletedEmploiCentre) {
        throw new Error("EmploiCentre not found for deletion.");
      }
      
      await TimeTableCentre.updateMany(
        { sessions: id },
        { $pull: { sessions: id } }
      );
      
      return deletedEmploiCentre;
    } catch (error) {
      throw new Error(`Error deleting EmploiCentre: ${error.message}`);
    }
  }

  async listEmploiCentres(filter = {}) {
    try {
      return await EmploiCentre.find(filter).populate([ "instructor", "subject"]);
    } catch (error) {
      throw new Error(`Error listing EmploiCentres: ${error.message}`);
    }
  }
  async getEmploiCentreByInstructor(instructorId) {
    try {
      const emploiCentre = await EmploiCentre.find({ instructor: instructorId }).populate("subject")
      .populate({
        path: "class",
        select: "_id name",
      });
      return emploiCentre;
    } catch (error) {
      throw new Error(error?.message || "Internal Server Error");
    }
  }
  async getEmploiByStudent(studentId) {
    try {
        // Step 1: Find student and get their class
        const student = await User.findById(studentId);
        if (!student) throw new Error("Student not found");

        // Step 2: Find timetable(s) for that class
        const classIds = student?.classes; // Assuming `classes` is an array
        const allSessions = [];

        for (const classId of classIds) {
            const sessions = await EmploiCentre.find({ class: classId })
                .populate(["instructor", "subject"]);
            allSessions.push(...sessions); // Spread operator pour éviter l'array imbriqué
        }

        return allSessions;
    } catch (error) {
        throw new Error(`Error fetching emploi du temps: ${error.message}`);
    }
}
}

module.exports = new EmploiCentreController();
