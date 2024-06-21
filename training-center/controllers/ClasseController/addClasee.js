const User = require("../../../global/models/User");
const { CenterFormationConfig } = require("../../../global/models/ScholarityConfig");
const Classe = require("../../models/Classe");
module.exports = {
  /**
   * This method adds classes to the system.
   * @author kamel fardi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async addClasse(req, res) {

    const classe = req.body; // Extracting classes data from the request body
    try {
      const user = req.user; // Extracting the user from the request object
      if (user.role !== 'admin' && user.role !== 'company-admin' && user.role !== 'editor') return res.status(404).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin

      let scholarityConfigId;
      // Checking if scholarityConfigId is provided in the query parameters
      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
      scholarityConfigId = req.query.scholarityConfigId; // Assigning the provided scholarityConfigId

      // Retrieving existing class names for the given scholarityConfigId
      const existingClasseName = new Set((await Classe.find({ scholarityConfigId })).map((cls) => cls.name.toLowerCase()));

      // Checking if the class name is provided

      if (!classe.name) return res.status(400).json({ message: "Name is required" }); // Ensuring class name is provided

      // Checking if the class name already exists for the given scholarityConfigId
      if (existingClasseName.has(classe.name.toLowerCase())) return res.status(400).json({ message: `Le nom de la classe "${classe.name}" existe déjà, merci de saisir un autre nom !` });

      // Creating a new instance of Classe
      const newClasse = new Classe({
        name: classe.name,
        scholarityConfigId: scholarityConfigId,
        startDate: classe.startDate,
        endDate: classe.endDate,
        students: classe.students && classe.students.length > 0 ? classe.students : [],
        subjects_instructors: classe.subjects_instructors && classe.subjects_instructors.length > 0 ? classe.subjects_instructors : [],
        // instructors: classe.instructors && classe.instructors.length > 0 ? classe.instructors : [],
        // subjects: classe.subjects && classe.subjects.length > 0 ? classe.subjects : []
      });

      // Retrieving the training company scholarity configuration
      const config = await CenterFormationConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
      config.classes.push(newClasse._id); // Updating config with the newly added class ID
      // Inserting the classes into the database
      const savedClasse = await newClasse.save(); config.classes.push(savedClasse._id); // Updating config with the newly added class ID
      await config.save();

      // Updating the students with the new class information
      let students = [];
      if (classe.students && classe.students.length > 0) {
        // Retrieving student data for the class if students are provided
        students = await User.find({ _id: { $in: classe.students } });

        // Updating students' class references
        for (const std of students) {
          std.classe = savedClasse._id;
          await std.save();
        }
      }



      let instructorsIds = [];
      if (classe.subjects_instructors && classe.subjects_instructors.length > 0) {
        //check if if there is a duplicated subject
        const subjects = classe.subjects_instructors.map(si => si.subject);
        const uniqueSubjects = new Set(subjects);
        if (uniqueSubjects.size !== subjects.length) {
          return res.status(400).json({ message: "Duplicate subjects are not allowed in subjects_instructors." });
        }
        // Retrieving instructors data for the class if instructors are provided
        for (const instr of classe.subjects_instructors) {
          instructorsIds.push(instr.instructor);
        }
      }
      // Updating the instructors with the new class information
      let instructors = [];
      if (instructorsIds.length > 0) {
        // Retrieving instructors data for the class if instructors are provided
        instructors = await User.find({ _id: { $in: instructorsIds } });// Updating instructors's class references
        for (const instr of instructors) {
          instr.classes.push(savedClasse._id);
          await instr.save();
        }
      }

      // Sending success response with saved classes data
      res.status(201).json({ message: "Classes ajoutées avec succès", savedClasse });
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
}
