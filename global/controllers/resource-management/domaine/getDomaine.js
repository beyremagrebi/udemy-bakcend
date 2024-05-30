const Domaine = require("../../../models/Domaine");

/**
 * Retrieves all domaines for a given facility ID.
 * @author Med Aziz Guennichi
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 */
const getAllDomain = async (req, res) => {
    const { facilityId } = req.params;
    try {
        // Retrieve all domaines with the specified facility ID
        const domaines = await Domaine.find({ facilityId }).populate("departements");
        
        // Return the domaines as a JSON response with a status code of 200
        res.status(200).json(domaines);
    } catch (error) {
        console.log(error);

        // Return an error message as a JSON response with a status code of 500
        res.status(500).json({ message: "Internal server error" });
    }
}

/**
 * Get the domain by code
 * @author Med Aziz Guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 */
const getDomainByCode = async (req, res) => {
    // Extract the code from the request parameters
    const { code } = req.params;
    try {
      // Find the domain by code and populate its departements
      const domaine = await Domaine.findOne({ code }).populate("departements");
      if (!domaine) {
        // If domain not found, return a 404 response with an error message
        return res.status(404).json({ message: "Domaine not found" });
      }
      // If domain found, return a 200 response with the domain object
      res.status(200).json(domaine);
    } catch (error) {
      // If an error occurred, log the error and return a 500 response with an error message
      console.log(error);
      res.status(500).json({ message: "Internal server error" });
    }
  };
module.exports = {
    getAllDomain,
    getDomainByCode
}