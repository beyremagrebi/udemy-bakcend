
const EmploiExam = require("../../models/emploiExam/EmploiExam");
const EmploiExamHelper = require("./emploiExamHelper");

class EmploiExamController {
  constructor() {
    this.helper = new EmploiExamHelper();
  }

  /**
   * Create a new EmploiExam entry.
   * @param {Object} data - The data for the new EmploiExam.
   * @returns {Promise<Object>} - The created EmploiExam document.
   */
  async createEmploiExam(data) {
    try {
      // Validate fields using the helper
      this.helper.validateDay(data.day);
      this.helper.validateColor(data.color);
      data.duration = this.helper.calculateDuration(data.startTime, data.endTime);

      const emploiExam = new EmploiExam(data);
      await emploiExam.save();
      return emploiExam;
    } catch (error) {
      throw new Error(`Error creating EmploiExam: ${error.message}`);
    }
  }

  /**
   * Retrieve a single EmploiExam by ID.
   * @param {String} id - The ID of the EmploiExam.
   * @returns {Promise<Object>} - The found EmploiExam document.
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
   * Update an existing EmploiExam by ID.
   * @param {String} id - The ID of the EmploiExam.
   * @param {Object} data - The updated data.
   * @returns {Promise<Object>} - The updated EmploiExam document.
   */
  async updateEmploiExam(id, data) {
    try {
      if (data.day) this.helper.validateDay(data.day);
      if (data.color) this.helper.validateColor(data.color);
      if (data.startTime && data.endTime) {
        data.duration = this.helper.calculateDuration(data.startTime, data.endTime);
      }

      const updatedEmploiExam = await EmploiExam.findByIdAndUpdate(id, data, { new: true });
      if (!updatedEmploiExam) {
        throw new Error("EmploiExam not found for update");
      }
      return updatedEmploiExam;
    } catch (error) {
      throw new Error(`Error updating EmploiExam: ${error.message}`);
    }
  }

  /**
   * Delete an EmploiExam by ID.
   * @param {String} id - The ID of the EmploiExam.
   * @returns {Promise<Object>} - The deleted EmploiExam document.
   */
  async deleteEmploiExam(id) {
    try {
      const deletedEmploiExam = await EmploiExam.findByIdAndDelete(id);
      if (!deletedEmploiExam) {
        throw new Error("EmploiExam not found for deletion");
      }
      return deletedEmploiExam;
    } catch (error) {
      throw new Error(`Error deleting EmploiExam: ${error.message}`);
    }
  }

  /**
   * List all EmploiExams with optional filters.
   * @param {Object} filter - The filters to apply.
   * @returns {Promise<Array>} - The list of EmploiExam documents.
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
}

module.exports = new EmploiExamController();
