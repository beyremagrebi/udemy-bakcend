const Classe = require("../../../models/scholarity/faculty/Classe");
const User = require("../../../models/User");
const Planing = require("../../../models/planing/Planing");
const Facility = require("../../../models/Facility");

/**
 * Helper class for managing operations related to planning.
 * @class
 */
class PlanningHelper {
  /**
   * Constructor for the PlanningHelper class.
   * Initializes the classeModel, planingModel, and facilityModel properties.
   */
  constructor() {
    this.classeModel = Classe;
    this.planingModel = Planing;
    this.facilityModel = Facility;
    this.userModel = User;

    this.getOnePlaningGlobal = async function (planingId, populated) {
      const planing = await this.planingModel.findById(planingId).populate("class prof sessions planingSettings");
      if (!planing) throw { success: false, status: 404, message: "Planning not found" }; // Corrected typo: changed 'fase' to 'false'
      return populated ? await planing.populate("class prof") : planing;
    };    
  }

  /**
   * Asynchronous function to add a planning to a class.
   * 1. Tries to find the class based on the provided class code.
   * 2. If the class is found, creates and saves a new planning document for the class.
   * 3. Returns an object with success status, HTTP status code, and either the saved planning data or an error message.
   * 4. If an error occurs during the process, logs the error, and returns an object with failure status, HTTP status code, and error message.
   * @author Med Aziz Guennichi
   * @param {string} classeCode - The code of the class to which the planning is added.
   * @param {Object} planningData - The data for the new planning document.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing the success status, HTTP status code, and either the saved planning data or an error message.
   */
  async addPlanning(professorId, planningData) {
    try {
      // Find the professor based on the provided professorId
      const professor = await this.findProfessor(professorId);
  
      // Create and save a new planning document for the professor
      const savedPlanning = await this.createAndSavePlanning(professor, planningData);
  
      // Return an object with success status, HTTP status code, and saved planning data
      return { success: true, status: 201, data: savedPlanning };
    } catch (error) {
      // Log errors, and return an object with failure status, HTTP status code, and error message
      return { success: false, status: error.status || 500, message: error.message || "Internal Server Error" };
    }
  }
  

  /**
   * Asynchronous function to find a class based on its code.
   *
   * 1. Finds a class based on the provided class code.
   * 2. Throws an error with status code 404 if the class is not found.
   * 3. Returns the found class.
   *
   * @private
   * @author Med Aziz Guennichi
   * @param {string} classeCode - The code of the class to find.
   * @returns {Promise<Object>} - A Promise that resolves to the found class.
   * @throws {Object} - Throws an error with status code 404 if the class is not found.
   */
  /* async findClasse(classeCode) {
    // Finds a class based on the provided class code
    const classe = await this.classeModel.findOne({ code: classeCode });

    // Throws an error with status code 404 if the class is not found
    if (!classe) {
      throw { status: 404, message: "Class not found" };
    }

    // Returns the found class
    return classe;
  } */

  async findProfessor(professorId) {
    // Finds a professor based on the provided professorId
    const professor = await this.userModel.findOne({ _id: professorId });

    // Throws an error with status code 404 if the professor is not found
    if (!professor) {
      throw { status: 404, message: "Professor not found" };
    }

    // Returns the found professor
    return professor;
}


  /**
   * Asynchronous function to create and save a new planning document for a class.
   * @author Med Aziz Guennichi
   * @private
   * 1. Finds the facility with the provided class's facility ID.
   * 2. Creates a new planning document with the provided planning data, class ID, and facility ID.
   * 3. Saves the new planning document.
   * 4. Adds the ID of the saved planning document to the class's planings array and saves the class.
   * 5. Adds the ID of the saved planning document to the facility's planings array and saves the facility.
   * 6. Returns the saved planning document.
   * @param {Object} classe - The class for which the planning is created.
   * @param {Object} planningData - The data for the new planning document.
   * @returns {Promise<Object>} - A Promise that resolves to the saved planning document.
   */
  
  async createAndSavePlanning(professor, planningData) {
    // Find the facility with the provided professor's facility ID
    const findFacility = await this.getFacility(professor.facility);
  
    if (!findFacility) {
      throw new Error("Facility not found");
    }
  
    // Extract planning settings data from planningData
    const { planingSettings, ...planningDataWithoutSettings } = planningData;
  
    // Creates a new planning document with the provided planning data, professor ID, and facility ID
    const planning = new this.planingModel({
        ...planningDataWithoutSettings,
        prof: professor._id,
        facility: findFacility._id,
        planingSettings: planingSettings 
    });
  
    // Saves the new planning document
    const savedPlanning = await planning.save();
    // Adds the ID of the saved planning document to the professor's plannings array and saves the professor
    professor.plannings.push(savedPlanning._id);
    await professor.save();

  /*   // Adds the ID of the saved planning document to the facility's plannings array and saves the facility
    findFacility.plannings.push(savedPlanning._id);
    await findFacility.save();
 */
    // Returns the saved planning document
    return savedPlanning;
}


  /**
   * @author Med Aziz Guennichi
   * Asynchronous function to retrieve all planings associated with a facility.
   * 1. Finds all planings with the specified facility ID.
   * 2. Populates the "classe" and "sessions" fields for each planning.
   * 3. Returns an array containing all the retrieved planings.
   *
   * @param {string} facilityId - The ID of the facility to retrieve planings for.
   * @returns {Promise<Array>} - A Promise that resolves to an array containing all the retrieved planings.
   */
  async getAllPlanings(facilityId) {
    // Finds all planings with the specified facility ID
    const planings = await this.planingModel.find({ facility: facilityId }).populate("prof")
    .populate([
      { path: "sessions",populate:"instructor" },
      { path: "planingSettings" }
    ]);
    // Returns an array containing all the retrieved planings
    return planings;
  }

  /**
  * @private
  * @author Med Aziz Guennichi 
  * Asynchronous function to retrieve a facility by its ID.
  * 1. Finds a facility based on the provided facility ID.
  * 2. Throws an error with status code 404 if the facility is not found.
  * 3. Returns the found facility.
  * @param {string} facilityId - The ID of the facility to retrieve.
  * @returns {Promise<Object>} - A Promise that resolves to the found facility.
  * @throws {Object} - Throws an error with status code 404 if the facility is not found.
  */
  async getFacility(facilityId) {
    // Finds a facility based on the provided facility ID
    const facility = await this.facilityModel.findById(facilityId);

    // Throws an error with status code 404 if the facility is not found
    if (!facility) {
      throw { status: 404, message: "Facility not found" };
    }

    // Returns the found facility
    return facility;
  }

  /**
   * Asynchronous function to retrieve a single planning document by its ID.
   * 1. Finds a planning document based on the provided planing ID.
   * 2. Throws an error with status code 404 if the planning document is not found.
   * 3. Returns the found planning document.
   * @author Med Aziz Guennichi
   * @param {string} planingId - The ID of the planning document to retrieve.
   * @returns {Promise<Object>} - A Promise that resolves to the found planning document.
   * @throws {Object} - Throws an error with status code 404 if the planning document is not found.
   */
  async getOnePlaning(planingId) {
    try {
      const planing = await this.getOnePlaningGlobal(planingId, true);
      return { success: true, status: 200, data: planing };
    } catch (error) {
      // Handle the error thrown by getOnePlaningg
      return { success: false, status: 404, message: error.message || "Planning not found" };
    }
  }

  /**
   * Asynchronous function to update a planning document by its ID.
   * 1. Calls the `getOnePlaningGlobal` helper function to retrieve the planning document by its ID.
   * 2. Updates the planning document with the provided updated data using the `updateOne` method.
   * 3. Returns an object indicating the success status, HTTP status code, and a success message.
   * @author Med Aziz Guennichi
   * @param {string} planingId - The ID of the planning document to update.
   * @param {Object} updatedData - The updated data to apply to the planning document.
   * @returns {Promise<Object>} - A Promise that resolves to an object indicating the success status, HTTP status code, and a success message.
   */
  async updatePlaning(planingId, updatedData) {
    // Calls the helper function to retrieve the planning document by its ID
    const planing = await this.getOnePlaningGlobal(planingId, false);

    // Updates the planning document with the provided updated data using the updateOne method
    await planing.updateOne({ $set: updatedData }, { new: true });

    // Returns an object indicating the success status, HTTP status code, and a success message
    return { success: true, status: 200, message: "Planing updated successfully" };
  }

  /**
   * Asynchronous function to delete a planning document by its ID.
   * 1. Calls the `getOnePlaningGlobal` helper function to retrieve the planning document by its ID.
   * 2. Calls the `deletePlaningReference` helper function to remove references to the planning document.
   * 3. Deletes the planning document using the `deleteOne` method.
   * 4. Returns an object indicating the success status, HTTP status code, and a success message.
   * @author Med Aziz Guennichi
   * @param {string} planingId - The ID of the planning document to delete.
   * @returns {Promise<Object>} - A Promise that resolves to an object indicating the success status, HTTP status code, and a success message.
   */
  async deletePlaning(planingId) {
    // Calls the helper function to retrieve the planning document by its ID
    const planing = await this.getOnePlaningGlobal(planingId, false);
    
    // Deletes the planning document using the deleteOne method
    await planing.deleteOne();
    
    // Calls the helper function to remove references to the planning document
    await this.deletePlaningReference(planing);

    // Returns an object indicating the success status, HTTP status code, and a success message
    return { success: true, status: 200, message: "Planing deleted successfully" };
  }

  /**
   * Asynchronous function to remove references to a planning document.
   * 1. Calls the `getFacility` helper function to retrieve the facility associated with the planning document.
   * 2. Removes the planning document ID from the facility's planings array and saves the facility.
   * 3. Retrieves the class associated with the planning document.
   * 4. Removes the planning document ID from the class's planings array and saves the class.
   * @author Med Aziz Guennichi
   * @param {Object} planing - The planning document to remove references for.
   */
  async deletePlaningReference(planing) {
  /*   // Calls the helper function to retrieve the facility associated with the planning document
    const facility = await this.getFacility(planing.facility);

    // Removes the planning document ID from the facility's planings array and saves the facility
    facility.planings.pull(planing._id);
    await facility.save();
 */
    // Retrieves the class associated with the planning document
    const prof = await this.userModel.findById(planing.prof);

    // Removes the planning document ID from the class's planings array and saves the class
    prof.plannings.pull(planing._id);
    await prof.save();
  }

}

module.exports = PlanningHelper;
