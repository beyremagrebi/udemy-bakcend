const EmploiExam = require("../../models/emploiExam/EmploiExam");
const TimeTableExam = require("../../models/emploiExam/TimeTableExam");
const LevelAndFiliere = require("../../models/Niveau");
const EmploiExamHelper = require("./emploiExamHelper");

/**
 * Controller class for managing EmploiExam operations such as create, retrieve, update, delete, and list.
 * 
 * @class EmploiExamController
 * @author med-aziz-guennichi
 */
class EmploiExamController {
  constructor() {
    this.helper = new EmploiExamHelper();
  }

  /**
   * Create a new EmploiExam entry.
   * 
   * @param {Object} data - The data for the new EmploiExam.
   * @param {String} data.day - The day of the exam.
   * @param {String} data.color - The color representing the exam.
   * @param {String} data.startTime - The start time in HH:mm format.
   * @param {String} data.endTime - The end time in HH:mm format.
   * @returns {Promise<Object>} - The created EmploiExam document.
   * @throws {Error} If validation or saving fails.
   */
  async createEmploiExam(data, timeTableExam) {
    try {
      this.helper.validateDay(data.day);
      this.helper.validateColor(data.color);
      data.duration = this.helper.calculateDuration(data.startTime, data.endTime);

      const emploiExam = new EmploiExam(data);
      if (!await this.helper.checkSessionAvailble(emploiExam)) {
        return;
      }
      await emploiExam.save();
      return emploiExam;
    } catch (error) {
      throw new Error(`Error creating EmploiExam: ${error.message}`);
    }
  }

  /**
   * Retrieve a single EmploiExam by its ID.
   * 
   * @param {String} id - The ID of the EmploiExam to retrieve.
   * @returns {Promise<Object>} - The found EmploiExam document.
   * @throws {Error} If the EmploiExam is not found or retrieval fails.
   */
  async getEmploiExamById(id) {
    try {
      const emploiExam = await EmploiExam.findById(id).populate([
        "level",
        "instructor",
        "subject",
        "bloc",
        "room",
      ]);
      if (!emploiExam) {
        throw new Error("EmploiExam not found");
      }
      return emploiExam;
    } catch (error) {
      throw new Error(`Error retrieving EmploiExam: ${error.message}`);
    }
  }

  /**
   * Update an existing EmploiExam by its ID.
   * 
   * @param {String} id - The ID of the EmploiExam to update.
   * @param {Object} data - The data to update.
   * @returns {Promise<Object>} - The updated EmploiExam document.
   * @throws {Error} If validation or updating fails.
   */
  async updateEmploiExam(id, data) {
    try {
      if (data.day) this.helper.validateDay(data.day);
      if (data.color) this.helper.validateColor(data.color);
      if (data.startTime && data.endTime) {
        data.duration = this.helper.calculateDuration(data.startTime, data.endTime);
      }
      const originalEmploiExam = await EmploiExam.findById(id);
      if (!originalEmploiExam) {
        throw new Error("EmploiExam not found for update");
      }
      const updatedEmploiExam = await EmploiExam.findByIdAndUpdate(id, data, { new: true });
      if (!updatedEmploiExam) {
        throw new Error("EmploiExam not found for update");
      }
      const isSessionAvailable = await this.helper.checkSessionAvailble(updatedEmploiExam);
      if (!isSessionAvailable) {
        // Rollback to the original document
        await EmploiExam.findByIdAndUpdate(id, originalEmploiExam, { new: true });
        return;
      }
      return updatedEmploiExam;
    } catch (error) {
      throw new Error(`Error updating EmploiExam: ${error.message}`);
    }
  }

  /**
   * Delete an EmploiExam by its ID.
   * 
   * @param {String} id - The ID of the EmploiExam to delete.
   * @returns {Promise<Object>} - The deleted EmploiExam document.
   * @throws {Error} If the EmploiExam is not found or deletion fails.
   */
  async deleteEmploiExam(id) {
    try {
      const deletedEmploiExam = await EmploiExam.findByIdAndDelete(id);
      if (!deletedEmploiExam) {
        throw new Error("EmploiExam not found for deletion");
      }
      const timeTable = await TimeTableExam.findOne({ sessions: { $in: [deletedEmploiExam._id] } });
      if (timeTable) {
        timeTable.sessions.pull(deletedEmploiExam._id);
        await timeTable.save();
      }
      return deletedEmploiExam;
    } catch (error) {
      throw new Error(`Error deleting EmploiExam: ${error.message}`);
    }
  }

  /**
   * List all EmploiExams with optional filters.
   * 
   * @param {Object} [filter={}] - The filters to apply.
   * @returns {Promise<Array>} - The list of EmploiExam documents.
   * @throws {Error} If listing fails.
   */
  async listEmploiExams(filter = {}) {
    try {
      const emploiExams = await EmploiExam.find(filter).populate([
        "level",
        "instructor",
        "subject",
        "bloc",
        "room",
      ]);
      return emploiExams;
    } catch (error) {
      throw new Error(`Error listing EmploiExams: ${error.message}`);
    }
  }
  async getTimeTableWithLevel(levelId) {
    try {
      const level = await LevelAndFiliere.findById(levelId);
      if (!level) throw new Error("Level not found");
      const timeTable = await this.helper.checkLevelHasTimeTable(level);
      return timeTable;
    } catch (error) {
      throw new Error("Internal Server Error");
    }
  }
  async getEmploiExamByInstructor(instructorId) {
    try {
      const emploiExam = await this.helper.getEmploiExamByInstructor(instructorId);
      return emploiExam;
    } catch (error) {
      throw new Error(error?.message);
    }
  }
}

module.exports = new EmploiExamController();
