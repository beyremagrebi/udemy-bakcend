const User = require("../../../models/User");
const Planing = require("../../../models/planing/Planing");
const Session = require("../../../models/planing/Session");

/**
 * Helper class for managing operations related to sessions.
 */
class SessionHelper {
  /**
   * Constructor for the SessionHelper class.
   * Initializes the planingModel and sessionModel properties.
   */
  constructor() {
    this.planingModel = Planing;
    this.sessionModel = Session;
    this.userModel = User;
  }

  /**
   * Controller function to handle the addition of a session to a planing document.
   * 1. Attempts to find the planing document based on the provided planing ID using the `_findPlaningById` private function.
   * 2. If the planing document is not found, sends a JSON response with a 404 status and a "Planing not found" message.
   * 3. Creates a new session using the `_createSession` private function.
   * 4. Saves the session with the associated planing document using the `_saveSessionWithPlaning` private function.
   * 5. Sends a JSON response with a 201 status, a "Session created successfully" message, and the created session data.
   * 6. If an error occurs during the process, logs the error, and sends a JSON response with a 500 status and an "Internal Server Error" message.
   *
   * @author Med Aziz Guennichi
   * @param {Object} req - The Express request object.
   * @param {Object} res - The Express response object.
   */
  async addSession(req, res) {
    const { planId } = req.params;

    try {
      // Attempts to find the planing document based on the provided planing ID
      const planing = await this._findPlaningById(planId);

      // If the planing document is not found, sends a JSON response with a 404 status and a "Planing not found" message
      if (!planing) {
        return res.status(404).json({ message: "Planing not found" });
      }

      // Creates a new session using the provided session data
      const session = this._createSession(req.body);

      // Saves the session with the associated planing document
      await this._saveSessionWithPlaning(session, planing);

      // Sends a JSON response with a 201 status, a "Session created successfully" message, and the created session data
      res.status(201).json({ message: "Session created successfully", data: session });
    } catch (error) {
      // Logs errors and sends a JSON response with a 500 status and an "Internal Server Error" message
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

  /**
   * Private function to find a planing document by its ID.
   *
   * @author Med Aziz Guennichi
   * @private
   * @param {string} planId - The ID of the planing document to find.
   * @returns {Promise<Object|null>} - A Promise that resolves to the found planing document or null if not found.
   */
  async _findPlaningById(planId) {
    return await this.planingModel.findById(planId);
  }

  /**
   * Private function to create a new session instance with the provided session data.
   *
   * @author Med Aziz Guennichi
   * @private
   * @param {Object} sessionData - The data for the new session.
   * @returns {Object} - The created session instance.
   */
  _createSession(sessionData) {
    return new this.sessionModel(sessionData);
  }
  /**
   * Private function to find an instructor by its ID.
   *
   * @author Med Aziz Guennichi
   * @private
   * @param {string} instructorId - The ID of the instructor to find.
   * @returns {Promise<Object|null>} - A Promise that resolves to the found instructor or null if not found.
   */
  async _findInstructor(instructorId) {
    return this.userModel.findById(instructorId);
  }

  /**
   * Private function to save a session with the associated planing document.
   *
   * @author Med Aziz Guennichi
   * @private
   * @param {Object} session - The session instance to save.
   * @param {Object} planing - The planing document associated with the session.
   */
  async _saveSessionWithPlaning(session, planing) {
    const instructorId = planing.prof; // Assuming plannings.prof contains the instructor's ID
    if (!instructorId) {
        throw new Error("Instructor ID not provided in plannings");
    }

    // Find the instructor using the provided instructorId
    const instructor = await this._findInstructor(instructorId);
    if (!instructor) {
        throw new Error("Instructor not found");
    }

    // Push the session ID to the instructor's sessions array
    instructor.sessions.push(session._id);

    // Save the instructor
    await instructor.save();

    // Set the planing ID and class in the session instance
    session.planing = planing._id;
    session.classe = planing.classe;

    // Save the session instance
    await session.save();

    // Add the session ID to the planing document's sessions array and save the planing document
    planing.sessions.push(session._id);
    await planing.save();
}

  /**
  * Asynchronous function to retrieve all sessions associated with a planing document.
  *
  * @author Med Aziz Guennichi
  * @param {Object} req - The Express request object.
  * @param {Object} res - The Express response object.
  */
  async getSessions(req, res) {
    const { planId } = req.params;
    try {
      // Finds all sessions associated with the specified planing document and populates the "planing" field
      const sessions = await this.sessionModel.find({ planing: planId })
      .populate("planing instructor salle subject subjectType classes") .populate({
        path: "subjectType",
        populate: [{ path: "subject" }]
      });
      // Sends a JSON response with a 200 status and the retrieved sessions
      res.status(200).json(sessions);
    } catch (error) {
      // Logs errors and sends a JSON response with a 500 status and an "Internal Server Error" message
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

  /**
   * Asynchronous function to retrieve details of a specific session.
   *
   * @author Med Aziz Guennichi
   * @param {Object} req - The Express request object.
   * @param {Object} res - The Express response object.
   */
  async getOneSession(req, res) {
    const { sessionId } = req.params;
    try {
      // Finds the session with the specified ID and populates the "planing" field
      const session = await this.sessionModel.findById(sessionId).populate("planing");

      // Sends a JSON response with a 200 status and the retrieved session
      res.status(200).json(session);
    } catch (error) {
      // Logs errors and sends a JSON response with a 500 status and an "Internal Server Error" message
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
  /**
 * Asynchronous function to retrieve a session by its ID.
 *
 * @author Med Aziz Guennichi
 * @private
 * @param {string} sessionId - The ID of the session to retrieve.
 * @returns {Promise<Object>} - A Promise that resolves to the found session.
 */
  async _getSession(sessionId) {
    return await this.sessionModel.findById(sessionId);
  }

  /**
   * Express route handler to update a session.
   *
   * @author Med Aziz Guennichi
   * @param {Object} req - The Express request object.
   * @param {Object} res - The Express response object.
   */
  async updateSession(req, res) {
    const { sessionId } = req.params;
    const sessionData = req.body;
    try {
      // Finds the session with the specified ID and updates its data
      const session = await this._getSession(sessionId);
      await session.updateOne({ $set: sessionData });
      // Sends a JSON response with a 200 status and a success message
      res.status(200).json({ message: "Session updated successfully" });
    } catch (error) {
      // Logs errors and sends a JSON response with a 500 status and an "Internal Server Error" message
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

  /**
   * Express route handler to delete a session.
   *
   * @author Med Aziz Guennichi
   * @param {Object} req - The Express request object.
   * @param {Object} res - The Express response object.
   */
  async deleteSession(req, res) {
    const { sessionId } = req.params;
    try {
      // Retrieves the session by its ID
      const session = await this._getSession(sessionId);
      // Deletes references to the session and removes the session
      await this._deleteReference(session);
      await session.deleteOne();
      // Sends a JSON response with a 200 status and a success message
      res.status(200).json({ message: "Session deleted successfully" });
    } catch (error) {
      // Logs errors and sends a JSON response with a 500 status and an "Internal Server Error" message
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

  /**
   * Asynchronous function to delete references to a session.
   *
   * @author Med Aziz Guennichi
   * @private
   * @param {Object} session - The session to delete references for.
   */
  async _deleteReference(session) {
    const { planing } = session;
    // Find the planing model by ID
    const planingModel = await this.planingModel.findById(planing);
    if (!planingModel) {
      return;
    }
    // Removes the session ID from the planing model's sessions array
    planingModel.sessions = planingModel.sessions.filter(
      (sessionId) => sessionId.toString() !== session._id.toString()
    );
    await planingModel.save();
  
    // Find the user model by the instructor ID stored in the planing document
    const instructorId = planingModel.prof;
    if (!instructorId) {
      return;
    }
    const userModel = await this.userModel.findById(instructorId);
    if (!userModel) {
      return;
    }
    // Removes the session ID from the user's sessions array
    userModel.sessions = userModel.sessions.filter(
      (sessionId) => sessionId.toString() !== session._id.toString()
    );
    await userModel.save();
  }

}

module.exports = SessionHelper;
