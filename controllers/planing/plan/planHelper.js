const Classe = require("../../../models/Classe");
const Planing = require("../../../models/planing/Planing");

/**
 * Helper class for managing operations related to planning.
 */
class PlanningHelper {
  /**
   * Constructor for the PlanningHelper class.
   * Initializes the classeModel and planingModel properties.
   */
  constructor() {
    this.classeModel = Classe;
    this.planingModel = Planing;
  }

  /**
   * Asynchronous function to add a planning to a class.
   * @author Med Aziz Guennichi
   * 1. Finds the class based on the provided class code.
   * 2. Creates and saves a new planning document for the class.
   * 3. Returns an object with success status, HTTP status code, and either the saved planning data or an error message.
   *
   * @param {string} classeCode - The code of the class to which the planning is added.
   * @param {Object} planningData - The data for the new planning document.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the success status, HTTP status code, and either the saved planning data or an error message.
   */
  async addPlanning(classeCode, planningData) {
    try {
      // Find the class based on the provided class code
      const classe = await this.findClasse(classeCode);

      // Create and save a new planning document for the class
      const savedPlaning = await this.createAndSavePlanning(classe, planningData);

      // Return an object with success status, HTTP status code, and saved planning data
      return { success: true, status: 201, data: savedPlaning };
    } catch (error) {
      // Log errors, and return an object with failure status, HTTP status code, and error message
      console.error(error);
      return { success: false, status: error.status || 500, message: error.message || "Internal Server Error" };
    }
  }

  /**
   * Asynchronous function to find a class based on its code.
   * @author Med Aziz Guennichi
   * 1. Finds a class based on the provided class code.
   * 2. Throws an error with status code 404 if the class is not found.
   * 3. Returns the found class.
   *
   * @param {string} classeCode - The code of the class to find.
   * @returns {Promise<Object>} - A Promise that resolves to the found class.
   * @throws {Object} - Throws an error with status code 404 if the class is not found.
   */
  async findClasse(classeCode) {
    // Finds a class based on the provided class code
    const classe = await this.classeModel.findOne({ code: classeCode });

    // Throws an error with status code 404 if the class is not found
    if (!classe) {
      throw { status: 404, message: "Class not found" };
    }

    // Returns the found class
    return classe;
  }

  /**
   * Asynchronous function to create and save a new planning document for a class.
   * @author Med Aziz Guennichi
   * 1. Creates a new planning document with the provided planning data and the class ID.
   * 2. Saves the new planning document.
   * 3. Adds the ID of the saved planning document to the class's planings array and saves the class.
   * 4. Returns the saved planning document.
   *
   * @param {Object} classe - The class for which the planning is created.
   * @param {Object} planningData - The data for the new planning document.
   * @returns {Promise<Object>} - A Promise that resolves to the saved planning document.
   */
  async createAndSavePlanning(classe, planningData) {
    // Creates a new planning document with the provided planning data and the class ID
    const planing = new this.planingModel({
      ...planningData,
      classe: classe._id,
    });

    // Saves the new planning document
    const savedPlaning = await planing.save();

    // Adds the ID of the saved planning document to the class's planings array and saves the class
    classe.planings.push(savedPlaning._id);
    await classe.save();

    // Returns the saved planning document
    return savedPlaning;
  }
}
module.exports = PlanningHelper;
