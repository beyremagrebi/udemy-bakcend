const Period = require("../../../../models/Period");
const Level = require("../../../../models/Level");
const { v4: uuidv4 } = require("uuid");
const Facility = require("../../../../models/Facility");
const { isValidObjectId } = require("mongoose");
const Speciality = require("../../../../models/Speciality");

/**
 * PeriodHelper class provides helper methods for managing periods.
 * @author Med Aziz Guennichi
 * Includes methods for:
 * - Getting facility ID from request
 * - Creating new periods 
 * - Updating facility with new periods
 * - Upadating periods
 * - Get all Periods
 * - Get one period
 * - Get all periods with the level code
 * - Update periods information
 * - Change the level in period
 */
/**
 * PeriodHelper class provides helper methods for managing periods.
 */
class PeriodHelper {

  /**
   * Constructor
  */
  constructor() {
    this.levelModel = Level;
    this.periodModel = Period;
    this.uniqueId = uuidv4();
    this.facilityModel = Facility;
    this.specialityModel = Speciality;
  }

  /**
* @author Med Aziz Guennichi 
* Gets the facility ID for the request.
* 
* If the user is a company admin, requires the facility ID to be passed in 
* the query parameters and verifies the user has access to that facility.
* 
* If the user is not a company admin, returns their associated facility ID.
* 
* @param {Object} req - The request object
* @param {Object} user - The user making the request 
* @returns {String} The facility ID
*/
  async getFacilityId(req, user) {
    // Check if the user has the role of "company-admin"
    if (user.role === "company-admin") {

      // Ensure that a facility ID is specified in the request query
      if (!req.query.facilityId) throw new Error("You should specify the facility");

      // Retrieve the list of facilities owned by the user
      const ownedFacilities = user.ownedFacilities;

      // Find a matching facility ID in the list
      const matchIds = ownedFacilities.find(facility => facility._id.toString() === req.query.facilityId);

      // If no matching facility ID is found, throw an error indicating lack of access
      if (!matchIds) throw new Error("You don't have any access to add in this facility");

      // Return the specified facility ID if access is granted
      return req.query.facilityId;
    } else {
      // If the user is not a "company-admin", return the user's facility directly
      return user.facility;
    }
  }

  /**
  * @author Med Aziz Guennichi
  * Creates new period documents.
  * Loops through the provided periods array and creates a new period document for each one.
  * Populates the period with the provided name, code, start/end dates, 
  * facility ID, and level ID.
  * 
  * Searches for the level document matching the provided level code and 
  * adds the new period ID to the level's periods array.
  * 
  * Saves the updated level document.
  * 
  * Returns an array containing all the newly created period documents.
  * 
  * @param {Array} periods - Array of period objects
  * @param {Object} facility - The facility document
  * @returns {Array} The created period documents
  */
  async createPeriods(periods, facility) {
    const periodsCreated = [];

    for (const period of periods) {
      // Find the level document based on the provided level code
      const level = await this.levelModel.findOne({ code: period.level });

      // Throw an error if the level is not found
      if (!level) throw new Error("Level not found");

      // Create a new period document with the provided details
      const newPeriod = new this.periodModel({
        name: period.name,
        code: this.uniqueId,
        startDate: period.startDate,
        endDate: period.endDate,
        facility: facility._id,
        level: level._id,
      });

      // Add the new period to the list of created periods
      periodsCreated.push(newPeriod);

      // Add the new period's ID to the level's periods array and save the level document
      level.periods.push(newPeriod._id);
      await level.save();
    }

    // Return the array containing all the newly created period documents
    return periodsCreated;
  }

  /**
   * Asynchronous function to update a facility and its associated levels with saved periods.
   * @author Med Aziz Guennichi
   * Adds the IDs of the saved periods to the facility's periods array.
   * Saves the updated facility document.
   *
   * @param {Object} facility - The facility document to update.
   * @param {Array} savedPeriods - An array of saved period documents.
   * @returns {Promise<void>} - A Promise that resolves when the facility is successfully updated.
   */
  async updateFacilityAndLevels(facility, savedPeriods) {
    // Add the IDs of the saved periods to the facility's periods array
    facility.periods.push(...savedPeriods.map(per => per._id));

    // Save the updated facility document
    await facility.save();
  }

  /**
 * @author Med Aziz Guennichi
 * Asynchronous function to retrieve all periods associated with a given facility.
 * 
 * 1. Validates that the provided facility ID is a valid ObjectId and corresponds to an existing facility.
 * 2. If the facility is not found, throws an error.
 * 3. Retrieves periods associated with the specified facility, populating related data (level, classes, subjects, modules).
 * 4. For each period, fetches the speciality information associated with its level and updates the period's level object.
 * 5. Returns an array containing all retrieved periods.
 *
 * @param {string} facilityId - The ID of the facility to retrieve periods for.
 * @returns {Promise<Array>} - A Promise that resolves to an array containing all periods associated with the specified facility.
 * @throws {Error} - Throws an error if the facility is not found or if there is an issue with the database query.
 */
  async getAllPeriods(facilityId) {
    // Validate that the provided facility ID is a valid ObjectId and corresponds to an existing facility
    if (!isValidObjectId(facilityId) || !(await this.facilityModel.findById(facilityId))) {
      throw new Error("Facility not found");
    }
    // Retrieve periods associated with the specified facility, populating related data
    const periods = await this.periodModel.find({ facility: facilityId }).populate("level classes subjects modules semestres");
    // For each period, fetch the speciality information associated with its level and update the period's level object
    for (const period of periods) {
      if(!period.level) continue;
      const speciality = await this.getSpecialityWithDepartment(period.level.speciality);
      if (speciality) {
        period.level.speciality = speciality;
      }
    }
    // Return an array containing all retrieved periods
    return periods;
  }

  /**
    * @author Med Aziz Guennichi
    * Asynchronous function to retrieve a speciality along with its associated department.
    *
    * Retrieves the speciality document based on the provided speciality ID.
    * Populates the speciality document with the associated department.
    * Returns the speciality document with the populated department field.
    *
    * @param {string} specialityId - The ID of the speciality to retrieve.
    * @returns {Promise<Object | null>} - A Promise that resolves to the speciality document with the populated department field.
    *                                     Returns null if the speciality with the provided ID is not found.
 */
  async getSpecialityWithDepartment(specialityId) {
    // Retrieve the speciality document based on the provided speciality ID, populating the "department" field
    const speciality = await this.specialityModel.findById(specialityId).populate("departement");
    // Return the speciality document with the populated "department" field
    return speciality;
  }
  /**
 * @author Med Aziz Guennichi 
 * Asynchronous function to retrieve all periods associated with a given level code.
 *
 * 1. Retrieves the level document based on the provided level code using the getLevelByCode method.
 * 2. Throws an error if the level is not found.
 * 3. Retrieves periods associated with the specified level.
 * 4. Returns an array containing all retrieved periods.
 *
 * @param {string} levelCode - The code of the level to retrieve periods for.
 * @returns {Promise<Array>} - A Promise that resolves to an array containing all periods associated with the specified level.
 * @throws {Error} - Throws an error if the level is not found or if there is an issue with the database query.
 */
  async getAllPeriodsByLevel(levelCode) {
    // Retrieve the level document based on the provided level code
    const level = await this.getLevelByCode(levelCode);

    // Throw an error if the level is not found
    if (!level) throw new Error("Level not found");

    // Retrieve periods associated with the specified level
    const periods = await this.periodModel.find({ level: level._id });

    // Return an array containing all retrieved periods
    return periods;
  }

  /**
  * @author Med Aziz Guennichi 
  * Asynchronous function to retrieve a level document based on the provided level code.
  *
  * Retrieves the level document by querying the levelModel with the provided level code.
  * Populates the level document with its associated periods.
  * Returns the level document with the populated "periods" field.
  *
  * @param {string} levelCode - The code of the level to retrieve.
  * @returns {Promise<Object | null>} - A Promise that resolves to the level document with the populated "periods" field.
  *                                     Returns null if the level with the provided code is not found.
  */
  async getLevelByCode(levelCode) {
    // Retrieve the level document by querying the levelModel with the provided level code
    const level = await this.levelModel.findOne({ code: levelCode }).populate("periods");
    // Throw an error if the level is not found
    if (!level) throw new Error("Level not found");
    // Return the level document with the populated "periods" field
    return level;
  }

  /**
 * @author Med Aziz Guennichi 
 * Asynchronous function to retrieve a period document based on the provided period code.
 *
 * Retrieves the period document by querying the periodModel with the provided period code.
 * Throws an error if the period is not found.
 * Returns the period document if found.
 *
 * @param {string} code - The code of the period to retrieve.
 * @returns {Promise<Object>} - A Promise that resolves to the period document.
 * @throws {Error} - Throws an error if the period with the provided code is not found.
 */
  async getOnePeriodByCode(code) {
    // Retrieve the period document by querying the periodModel with the provided period code
    const period = await this.periodModel.findOne({ code });

    // Throw an error if the period is not found
    if (!period) throw new Error("Period not found");

    // Return the period document if found
    return period;
  }

  /**
  * @author Med Aziz Guennichi 
  * Asynchronous function to update a period based on its code.
  *
  * 1. Retrieves the period document by querying the periodModel with the provided period code.
  * 2. Throws an error if the period is not found.
  * 3. Updates the period document with the provided update data.
  * 4. Returns the updated period document.
  *
  * @param {string} code - The code of the period to update.
  * @param {Object} updateData - The data to update the period with.
  * @returns {Promise<Object>} - A Promise that resolves to the updated period document.
  * @throws {Error} - Throws an error if the period with the provided code is not found or if there is an issue with the database update.
  */
  async updatePeriodByCode(code, updateData) {
    // Retrieve the period document by querying the periodModel with the provided period code
    const period = await this.periodModel.findOne({ code });

    // Throw an error if the period is not found
    if (!period) {
      throw new Error("Period not found");
    }

    // Update the period document with the provided update data
    await period.updateOne({ $set: updateData }, { new: true });

    // Return the updated period document
    return { message: "Period is updated successfully" };
  }


  /**
 * @author Med Aziz Guennichi 
 * Asynchronous function to update the level of a period based on its code.
 *
 * 1. Retrieves the period document by querying the periodModel with the provided period code.
 * 2. Throws an error if the period is not found.
 * 3. Retrieves the old level document based on the period's current level.
 * 4. Retrieves the new level document based on the provided newLevelCode.
 * 5. Throws an error if the new level is not found.
 * 6. If the old level exists, removes the period from its periods array and saves the old level.
 * 7. Adds the period to the periods array of the new level and saves the new level.
 * 8. Updates the period's level field with the new level and saves the period.
 * 9. Returns a success message.
 *
 * @param {string} code - The code of the period to update.
 * @param {string} newLevelCode - The code of the new level.
 * @returns {Promise<Object>} - A Promise that resolves to a success message.
 * @throws {Error} - Throws an error if the period with the provided code is not found, if the new level is not found, or if there is an issue with the database update.
 */
  async updatePeriodLevelByCode(code, newLevelCode) {
    // Retrieve the period document by querying the periodModel with the provided period code
    const period = await this.periodModel.findOne({ code });

    // Throw an error if the period is not found
    if (!period) throw new Error("Period not found");

    // Retrieve the old level document based on the period's current level
    const oldLevel = await this.levelModel.findById(period.level);

    // Retrieve the new level document based on the provided newLevelCode
    const newLevel = await this.levelModel.findOne({ code: newLevelCode });

    // Throw an error if the new level is not found
    if (!newLevel) throw new Error("New level is not found");

    // If the old level exists, remove the period from its periods array and save the old level
    if (oldLevel) {
      oldLevel.periods.pull(period._id);
      await oldLevel.save();
    }

    // Add the period to the periods array of the new level and save the new level
    newLevel.periods.push(period._id);
    await newLevel.save();

    // Update the period's level field with the new level and save the period
    period.level = newLevel._id;
    await period.save();

    // Return a success message
    return { message: "Period is updated successfully" };
  }
  /**
   * @author Med Aziz Guennichi
   * Asynchronous function to delete a period based on its code.
   *
   * 1. Retrieves the period document by querying the Period model with the provided period code.
   * 2. If the period is not found, returns an error message and status code 404.
   * 3. Deletes the period document.
   * 4. Returns a success message and status code 200.
   * 5. Logs errors and returns an error message and status code 500 if there is an issue with the database operation.
   *
   * @param {string} code - The code of the period to delete.
   * @returns {Promise<Object>} - A Promise that resolves to an object containing either a success message and status code 200 or an error message and status code 404 or 500.
   */
  async deletePeriodByCode(code) {
    try {
      // Retrieve the period document by querying the Period model with the provided period code
      const period = await Period.findOne({ code });

      // If the period is not found, return an error message and status code 404
      if (!period) {
        return { error: "Period not found", status: 404 };
      }

      // delete the oeruid references
      await this.deletePeriodReferences(period._id);

      // Delete the period document
      await period.deleteOne();

      // Return a success message and status code 200
      return { message: "Period is deleted successfully", status: 200 };
    } catch (error) {
      // Log errors and return an error message and status code 500 if there is an issue with the database operation
      console.log(error);
      return { error: "Internal Server Error", status: 500 };
    }
  }

  /**
 * @author Med Aziz Guennichi 
 * Asynchronous function to delete references to a period from related models.
 * 
 * Updates the facilityModel and levelModel to remove references to the specified period ID.
 * - Removes the period ID from the periods array of all facilities associated with the period.
 * - Removes the period ID from the periods array of all levels associated with the period.
 *
 * @param {string} periodId - The ID of the period for which references should be deleted.
 * @returns {Promise<void>} - A Promise that resolves when the operation is complete.
 */
  async deletePeriodReferences(periodId) {
    // Remove the period ID from the periods array of all facilities associated with the period
    await this.facilityModel.updateMany({ periods: periodId }, { $pull: { periods: periodId } });

    // Remove the period ID from the periods array of all levels associated with the period
    await this.levelModel.updateMany({ periods: periodId }, { $pull: { periods: periodId } });
  }


}

module.exports = PeriodHelper;
