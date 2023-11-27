const Domaine = require("../../../models/Domaine");
const Departement = require("../../../models/Departement");
const Facility = require("../../../models/Facility");

/**
 * Check if a domaine has references to departements
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
exports.checkDomaineReferences = async (req, res) => {
    try {
      const { code } = req.params;
  
      // Find the domaine by code
      const domaine = await Domaine.findOne({ code });
  
      // If the domaine is not found, return a 404 error
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }
  
      // Find all departements that reference the domaine
      const departements = await Departement.find({ domaine: domaine._id });
  
      // If there are departements referencing the domaine, return a 201 status code
      if (departements.length > 0) {
        return res
          .status(201)
          .json({ message: "Domaine has references to departements" });
      }
  
      // If there are no departements referencing the domaine, return a 200 status code
      res.status(200).json({ message: "Domaine is Ready to delete" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal server error" });
    }
  };

/**
 * Delete all references to a domaine.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The response object.
 */
exports.deleteDomaineReferences = async (req, res) => {
    const { code } = req.params;
  
    try {
      // Find the domaine
      const domaine = await Domaine.findOne({ code });
  
      if (!domaine) {
        // If the domaine is not found, return a 404 error
        return res.status(404).json({ message: "Domaine not found" });
      }
  
      // Remove all departements associated with the domaine
      domaine.departements = [];
      await domaine.save();
  
      // Remove the reference to the domaine in all departements
      await Departement.updateMany(
        { domaine: domaine._id },
        { $unset: { domaine: true } }
      );
  
      // Return a success message
      return res
        .status(200)
        .json({ message: "Domaine references deleted successfully" });
    } catch (error) {
      // If there is an error, log it and return a 500 error
      console.log(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };
/**
 * Delete a domaine by its code.
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - The response object.
 */
exports.deleteDomaine = async (req, res) => {
    const { code } = req.params;
  
    try {
      // Find the domaine by its code
      const domaine = await Domaine.findOne({ code });
  
      // If the domaine is not found, return a 404 error
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }
  
      // Remove the domaine from the facility's domaines array
      await Facility.updateOne({ _id: domaine.facilityId, "domaines": domaine._id },{ $pull: { "domaines": domaine._id } });
  
      // Unset the domaine field in all departements that reference the domaine
      await Departement.updateMany({ domaine: domaine._id },{ $unset: { domaine: true } });
  
      // Delete the domaine
      await domaine.deleteOne();
  
      // Return a success message
      return res.status(200).json({ message: "Domaine deleted successfully" });
    } catch (error) {
      // If there is an error, log it and return a 500 error
      console.log(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  };