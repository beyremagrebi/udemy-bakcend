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
      const domaine = await Domaine.findOne({ code });
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }

      const existingDomaneName = await Domaine.findOne({ name: req.body.name });
      if (existingDomaneName && existingDomaneName.code !== code && existingDomaneName.facilityId.toString() === domaine.facilityId.toString()) {
        return res.status(400).json({ message: `Le nom du domaine existant :${req.body.name}, merci de saisir un autre nom !` });
      }
    
      domaine.name = req.body.name;
      await domaine.save();
          
      // Return the updated domain object
      res.status(200).json(domaine);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

module.exports = updateDomain;