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
      // find the others domaines in the same facility
      const otherDomaines = await Domaine.find({ facilityId: domaine.facilityId });

      let dublicateNameFound = false;
      // check if the name already exists
      otherDomaines.forEach((d) => {
        if (d.name.toUpperCase() === req.body.name.toUpperCase() && d.code !== code) {
          dublicateNameFound = true;
        }
      });
      // if the name already exists, return an error
      if(dublicateNameFound){
        return res.status(400).json({ message: `Le nom du domaine existant :${req.body.name}, merci de saisir un autre nom !` });
      }
      // update the name
      domaine.name = req.body.name;
      await domaine.save();
          
      // Return the updated domain object
      return res.status(200).json(domaine);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

module.exports = updateDomain;