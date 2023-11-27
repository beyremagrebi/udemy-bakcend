const Domaine = require("../../../models/Domaine");

/**
 * Updates the name of a domain.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The updated domain object or an error response.
 */
const updateDomain = async (req, res) => {
    const { code } = req.params;
    
    try {
        // Check if the name is empty
      if (req.body.name === "") {
        return res.status(400).json({ message: "Name is required" });
      }
      // Find and update the domain by code
      const domaine = await Domaine.findOneAndUpdate({ code },{ $set: { name: req.body.name } },{ new: true });
       // If the domain is not found, return a 404 error
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }
      // Return the updated domain object
      res.status(200).json(domaine);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

module.exports = updateDomain;