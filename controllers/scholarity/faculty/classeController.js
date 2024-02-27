const User = require("../../../models/User");
const { UniversityScholarityConfig } = require("../../../models/scholarity/ScholarityConfig");
const Classe = require("../../../models/scholarity/faculty/Classe");
const Parcours = require("../../../models/scholarity/faculty/Parcours");
const Periode = require("../../../models/scholarity/faculty/Periode");

module.exports = {
  /**
   * This method adds classes to the system.
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async addClasse(req, res) {
    const classes = req.body; // Extracting classes data from the request body
    try {
      let scholarityConfigId;
      // Checking if scholarityConfigId is provided in the query parameters
      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
      scholarityConfigId = req.query.scholarityConfigId; // Assigning the provided scholarityConfigId
  
      // Retrieving existing class names for the given scholarityConfigId
      const existingClasseName = new Set((await Classe.find({ scholarityConfigId })).map((cls) => cls.name.toLowerCase()));
  
      const classesToInsert = []; // Array to store classes to be inserted
  
      // Iterating through each class data provided
      for (const classe of classes) {
        if (!classe.name) return res.status(400).json({ message: "Name is required" }); // Ensuring class name is provided
  
        // Checking if the class name already exists for the given scholarityConfigId
        if (existingClasseName.has(classe.name.toLowerCase())) return res.status(400).json({ message: `Le nom de la classe "${classe.name}" existe déjà, merci de saisir un autre nom !` });
  
        // Retrieving periode data for the class
        const periode = await Periode.findById(classe.periode);
        if (!periode) return res.status(404).json({ message: "Periode not found" }); // Handling if periode is not found
  
        // Retrieving parcour data for the class
        const parcour = await Parcours.findById(classe.parcour);
        if (!parcour || !parcour.niveau) return res.status(400).json({ message: "Parcour or level not found" }); // Handling if parcour or level is not found
  
        let students = [];
        if (classe.students && classe.students.length > 0) {
          // Retrieving student data for the class if students are provided
          students = await User.find({ _id: { $in: classe.students } });
          // Updating students' class references
          for (const std of students) {
            std.classe = newClasse._id;
            await std.save();
          }
        }
  
        // Creating a new instance of Classe
        const newClasse = new Classe({
          name: classe.name,
          parcour: parcour._id,
          abilityMaximum: classe.abilityMaximum,
          scholarityConfigId: scholarityConfigId,
          periode: periode._id,
          students: students.length > 0 ? students.map(std => std._id) : []
        });
  
        // Adding the new class to the array for insertion
        classesToInsert.push(newClasse);
        existingClasseName.add(classe.name); // Adding the class name to the set of existing names
  
        // Updating parcour and periode with the new class
        parcour.classes.push(newClasse._id);
        await parcour.save();
        periode.classes.push(newClasse._id);
        await periode.save();
      }
  
      // Retrieving the university scholarity configuration
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
  
      // Inserting the classes into the database
      const savedClasses = await Classe.insertMany(classesToInsert);
      config.classes.push(...savedClasses.map(cls => cls._id)); // Updating config with the newly added class IDs
      await config.save();
  
      // Sending success response with saved classes data
      res.status(201).json({ message: "Classes ajoutées avec succès", savedClasses });
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
  
  /**
   * This method retrieves all classes associated with a specific scholarityConfigId.
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   */
  async getAllClasses(req, res) {
    const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
    try {
      // Finding all classes associated with the provided scholarityConfigId and populating related fields
      const classes = await Classe.find({ scholarityConfigId }).populate({
        path: "parcour",
        populate: [{ path: "niveau" },{path:"speciality",populate: [{ path: "departement" }]}]
      }).populate('periode students instructors');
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
      const classe = await Classe.findById(id) .populate({
        path: "parcour",
        populate: [{ path: "niveau" }]
      });
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found
      res.status(200).json(classe); // Sending the retrieved class as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
  /**
   * This method updates information about a specific class.
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async updateClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
      // Finding the class by its ID
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

      // Checking if the name is provided and not empty
      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });

      let duplicateNameFound = false; // Flag to track duplicate class names
      // Finding other classes with the same scholarityConfigId to check for duplicate names
      const otherClasses = await Classe.find({ scholarityConfigId: classe.scholarityConfigId });
      otherClasses.forEach((cls) => {
        if (cls.name.toLowerCase() === req.body.name.toLowerCase() && cls._id.toString() !== id) duplicateNameFound = true;
      });
      if (duplicateNameFound) return res.status(400).json({ message: `Le nom de la classe "${req.body.name}" existe dejà, merci de saisir un autre nom !` }); // Handling if duplicate name is found

      // Updating class properties based on request body
      classe.abilityMaximum = req.body.abilityMaximum || classe.abilityMaximum;
      classe.name = req.body.name;

      // Updating parcour if provided and different from the current parcour
      if (req.body.parcour && req.body.parcour !== classe.parcour) {
        const oldParcour = await Parcours.findById(classe.parcour);
        oldParcour && oldParcour.classes.pull(classe._id);
        const newParcour = await Parcours.findById(req.body.parcour);
        if (!newParcour) return res.status(400).json({ message: "New Parcour not found" });
        if (!newParcour.niveau) return res.status(400).json({ message: "Level is not found in this parcour" });
        newParcour.classes.push(classe._id);
        await newParcour.save();
        classe.parcour = newParcour._id;
        await oldParcour.save();
      }

      // Updating periode if provided and different from the current periode
      if (req.body.periode && req.body.periode !== classe.periode) {
        const oldPeriode = await Periode.findById(classe.periode);
        oldPeriode && oldPeriode.classes.pull(classe._id);
        const newPeriode = await Periode.findById(req.body.periode);
        if (!newPeriode) return res.status(404).json({ message: "New periode not found" });
        newPeriode.classes.push(classe._id);
        await newPeriode.save();
        classe.periode = newPeriode._id;
        await oldPeriode.save();
      }

      // Saving the updated class
      await classe.save();

      // Sending success response
      res.status(200).json(classe);
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
  /**
   * This method updates the students associated with a specific class.
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async updateStudentInClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    const { studentsToAdd, studentsToDelete } = req.body; // Extracting students to add and delete from request body
    try {
      // Finding the class by its ID
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

      // Removing students from the class
      if (studentsToDelete && studentsToDelete.length > 0) {
        for (let studentId of studentsToDelete) {
          const student = await User.findById(studentId);
          if (student) {
            student.classe = null;
            await student.save();
            classe.students.pull(student._id);
            await classe.save();
          }
        }
      }

      // Adding students to the class
      if (studentsToAdd && studentsToAdd.length > 0) {
        for (const studentId of studentsToAdd) {
          const student = await User.findById(studentId);
          if (!student) return res.status(404).json({ message: "Student not found" });
          student.classe = classe._id;
          await student.save();
          classe.students.push(student._id);
          await classe.save();
        }
      }

      // Sending success response
      res.status(200).json({ message: "Classe updated successfully", classe });
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
  /**
   * This method deletes a specific class.
   * @todo refactoring this function
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async deleteClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
      // Finding the class by its ID
      const classe = await Classe.findById(id);
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

      // Finding related university scholarity config, periode, parcour, and students
      const config = await UniversityScholarityConfig.findById(classe.scholarityConfigId);
      const periode = await Periode.findById(classe.periode);
      const parcour = await Parcours.findById(classe.parcour);
      const students = await User.find({ classe: classe._id });

      // Removing class reference from related objects and nullifying students' class references
      if (students.length > 0) {
        for (const std of students) {
          std.classe = null;
          await std.save();
        }
      }
      config && config.classes.pull(classe._id);
      config && await config.save();
      periode && periode.classes.pull(classe._id);
      periode && await periode.save();
      parcour && parcour.classes.pull(classe._id);
      parcour && await parcour.save();

      // Deleting the class
      await classe.deleteOne();

      // Sending success response
      res.status(200).json({ message: "Classe is deleted successfully" });
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  async getStudentsByClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
      // Finding the class by its ID
      const classe = await Classe.findById(id).populate('students');
      if (!classe) return res.status(404).json({ message: "Classe non trouvée" }); 

      // Extracting students from the class
      const students = classe.students;

      // Sending students associated with the class as a response
      res.status(200).json({ students });
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); 
    }
  },
}
