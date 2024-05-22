const User = require("../../../../models/User");
const { UniversityScholarityConfig } = require("../../../../models/scholarity/ScholarityConfig");
const Classe = require("../../../../models/scholarity/centerFormation/Classe");
const Subject = require("../../../../models/scholarity/centerFormation/Subject");
module.exports = {
    /**
     * This method adds classes to the system.
     * @author kamel fardi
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
    
          classe.name = req.body.name;
    
    
          // Checking if the startDate is provided and not empty
            if (req.body.startDate && req.body.startDate !== "") classe.startDate = req.body.startDate;
          // Checking if the endDate is provided and not empty
            if (req.body.endDate && req.body.endDate !== "") classe.endDate = req.body.endDate;
          // Saving the updated class
          await classe.save();
          // Sending success response
          res.status(200).json(classe);
        } catch (error) {
          console.log(error); // Logging any errors that occur
          res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
      },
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
      async updateInstructorInClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        const { instructorsToAdd, instructorsToDelete } = req.body; // Extracting students to add and delete from request body
        try {
          // Finding the class by its ID
          const classe = await Classe.findById(id);
          if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found
    
          // Removing instructors from the class
          if (instructorsToDelete && instructorsToDelete.length > 0) {
            for (let instructorsId of instructorsToDelete) {
              const instructor = await User.findById(instructorsId);
              if (instructor) {
                instructor.classes.pull(id);
                await instructor.save();
                classe.instructors.pull(instructor._id);
                await classe.save();
              }
            }
          }
    
          // Adding students to the class
          if (instructorsToAdd && instructorsToAdd.length > 0) {
            for (const instructorsId of instructorsToAdd) {
              const instructor = await User.findById(instructorsId);
              if (!instructor) return res.status(404).json({ message: "instructor not found" });
              classe.instructors.push(instructor._id);
              await classe.save();
              instructor.classes.push(classe._id);
              await instructor.save();
            }
          }
    
          // Sending success response
          res.status(200).json({ message: "Classe updated successfully", classe });
        } catch (error) {
          console.log(error); // Logging any errors that occur
          res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
        }
      },
      async updateSubjectInClasse(req, res) {
        const { id } = req.params; // Extracting class ID from request parameters
        const { subjectsToAdd, subjectsToDelete } = req.body; // Extracting students to add and delete from request body
        try {
          // Finding the class by its ID
          const classe = await Classe.findById(id);
          if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found
    
          // Removing subjects from the class
          if (subjectsToDelete && subjectsToDelete.length > 0) {
            for (let subjectsId of subjectsToDelete) {
              const subject = await Subject.findById(subjectsId);
              if (subject) {
                classe.subjects.pull(subject._id);
                await classe.save();
              }
            }
          }
    
          // Adding students to the class
          if (subjectsToAdd && subjectsToAdd.length > 0) {
            for (const subjectsId of subjectsToAdd) {
              const subject = await Subject.findById(subjectsId);
              if (!subject) return res.status(404).json({ message: "subject not found" });
              classe.subjects.push(subject._id);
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


}