const SessionHelper = require("./sessionHelper");

// Create an instance of the SessionHelper class
const sessionHelper = new SessionHelper();

/**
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


exports.getAllSessions = async (req, res) => {
  try {
    await sessionHelper.getSessions(req, res);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" })
  }
}

exports.getOneSession = async (req, res) => {
  try {
    await sessionHelper.getOneSession(req, res);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
