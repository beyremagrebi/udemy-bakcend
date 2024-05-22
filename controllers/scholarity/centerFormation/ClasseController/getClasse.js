const Facility = require("../../../../models/Facility");
const User = require("../../../../models/User");
const { UniversityScholarityConfig } = require("../../../../models/scholarity/ScholarityConfig");
const Classe = require("../../../../models/scholarity/centerFormation/Classe");
/**
   * This method retrieves all classes associated with a specific scholarityConfigId.
   * @author kamel fardi
   * @param {object} req 
   * @param {object} res 
   */
module.exports = {
async getAllClasses(req, res) {
    const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
    try {
      // Finding all classes associated with the provided scholarityConfigId and populating related fields
      const classes = await Classe.find({ scholarityConfigId }).populate('subjects students instructors');
      res.status(200).json(classes); // Sending the retrieved classes as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },

  // This method retrieves information about a specific class based on its ID.
  async getOneClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
      // Finding the class by its ID
      const classe = await Classe.findById(id).populate('subjects students instructors');
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found
      res.status(200).json(classe); // Sending the retrieved class as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
  async  getStudentsByClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
        // Finding the class by its ID
        const classe = await Classe.findById(id).populate('students');
        if (!classe) return res.status(404).json({ message: "Classe non trouvée" }); 
  
        // Extracting students from the class
        let students = classe.students;
  
        // Sorting students alphabetically by first name
        students.sort((a, b) => a.lastName.localeCompare(b.lastName));
  
        // Return all students in one array
        
            return res.status(200).json({ students});
        
    } catch (error) {
        console.log(error); // Logging any errors that occur
        res.status(500).json({ message: "Internal Server Error" }); 
    }
  },
}