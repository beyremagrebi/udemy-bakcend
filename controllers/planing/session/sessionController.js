const SessionHelper = require("./sessionHelper");

// Create an instance of the SessionHelper class
const sessionHelper = new SessionHelper();

/**
 * ------------------------------------------------------------------------------------------------------------------------- POST /add-session/:planId
 * Controller function to handle the addition of a session to a planing document.
 * Delegates the operation to the `addSession` method of the `SessionHelper` instance.
 *
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 */
exports.addSession = async (req, res) => {
  try {
    // Delegate the operation to the `addSession` method of the `SessionHelper` instance
    await sessionHelper.addSession(req, res);
  } catch (error) {
    // Log errors and send a JSON response with a 500 status and an "Internal Server Error" message
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * ------------------------------------------------------------------------------------------------------------------------- POST /get-all-sessions/:planId
 * Express route handler to retrieve all sessions associated with a planing document.
 *
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 */
exports.getAllSessions = async (req, res) => {
  try {
    // Invoke the corresponding method in the SessionHelper class to retrieve all sessions
    await sessionHelper.getSessions(req, res);
  } catch (error) {
    // Log errors and send a JSON response with a 500 status and an "Internal Server Error" message
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * ------------------------------------------------------------------------------------------------------------------------- POST /get-session/:sessionId
 * Express route handler to retrieve details of a specific session.
 *
 * @author Med Aziz Guennichi
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 */
exports.getOneSession = async (req, res) => {
  try {
    // Invoke the corresponding method in the SessionHelper class to retrieve details of a specific session
    await sessionHelper.getOneSession(req, res);
  } catch (error) {
    // Log errors and send a JSON response with a 500 status and an "Internal Server Error" message
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.updateSession = async (req, res) => {
  try {
    await sessionHelper.updateSession(req, res);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
