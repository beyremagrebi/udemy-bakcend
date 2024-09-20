const Subject = require("../models/Subject");
const User = require("../../global/models/User");
const { CenterFormationConfig } = require('../../global/models/ScholarityConfig.js');
const Classe = require("../models/Classe.js");
const xlsx = require('xlsx');
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck.js");
const SharedSubject = require("../models/SharedSubject.js");
const Lesson = require("../models/Lesson.js");
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const Attendance = require("../models/Attendance");
const mongoose = require('mongoose');

async function deleteSubjectAndRelations(subjectId) {
  try {
    // Find the subject first to get the scholarityConfigId
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return { status: 404, message: "Subject not found" };
    }

    // Find the associated ScholarityConfig by its ID
    const config = await CenterFormationConfig.findById(subject.scholarityConfigId);
    if (!config) {
      return { status: 404, message: "ScholarityConfig not found" };
    }

    // Remove the subject from the associated config
    config.subjects.pull(subjectId);
    await config.save();

    // Delete the subject itself
    await Subject.findByIdAndDelete(subjectId);

    // Delete classes that reference the subject
    await Classe.updateMany(
      { 'subjects_instructors.subject': new mongoose.Types.ObjectId(subjectId) },
      { $pull: { 'subjects_instructors': { 'subject': new mongoose.Types.ObjectId(subjectId) } } }
    );

    // Delete all lessons related to this subject
    await Lesson.deleteMany({ subjectId: new mongoose.Types.ObjectId(subjectId) });

    // Delete quizzes related to this subject
    await Quiz.deleteMany({ subject: new mongoose.Types.ObjectId(subjectId) });

    // Delete attendance records related to this subject
    await Attendance.deleteMany({ subjectId: new mongoose.Types.ObjectId(subjectId) });

    // Delete results related to this subject
    await Result.deleteMany({ subject: new mongoose.Types.ObjectId(subjectId) });

    console.log(`Deleted subject ${subjectId} and its related data.`);
    return { status: 200, message: `Subject ${subjectId} deleted successfully` };
  } catch (error) {
    console.error(`Error deleting subject: ${error.message}`);
    return { status: 500, message: `Error deleting subject: ${error.message}` };
  }
}


module.exports = {
  async createSubject(req, res) {
    const { name, instructors } = req.body;
    const scholarityConfigId = req.query.scholarityConfigId;
  
    if (!scholarityConfigId) {
      return res.status(400).json({ message: 'scholarityConfigId is required' });
    }
  
    try {
      const user = req.user;
  
      if (!user) {
        return res.status(403).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
      }
  
      if (!name) {
        return res.status(400).json({ message: 'Name is required' });
      }
  
      // Check if the subject name already exists
      const existingSubject = await Subject.findOne({ name });
      if (existingSubject) {
        return res.status(400).json({ message: `Le nom de la matière "${name}" existe déjà, merci de saisir un autre nom !` });
      }
  
      const newSubject = new Subject({
        name,
        instructors,
        scholarityConfigId,
      });
  
      const savedSubject = await newSubject.save();
  
      const config = await CenterFormationConfig.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: 'Scholarly configuration not found' });
      }
  
      config.subjects.push(savedSubject._id);
      await config.save();
  
      return res.status(200).json({ message: 'Matière ajoutée avec succès', savedSubject });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  async getOneSubject(req, res) {
    const { subjectId } = req.params;
    try {
      const subject = await Subject.findById(subjectId).populate('instructors');
      if (!subject) return res.status(404).json({ message: 'Matière non trouvée' });
      res.status(200).json(subject);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  async getAllSubjects(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const subjects = await Subject.find({ scholarityConfigId }).populate('instructors');
      res.status(200).json(subjects);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  async updateSubject(req, res) {
    const { id } = req.params;
    try {
      if (!req.body.name) {
        return res.status(400).json({ message: "Name is required" });
      }

      const subject = await Subject.findById(id);
      if (!subject) {
        return res.status(404).json({ message: "Matière non trouvée" });
      }
      //if the subject scholarityConfigId is not present in one of the user.ownedfacilities return an error
      const config = await CenterFormationConfig.findById(subject.scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" });
      }

      // Check if the new name already exists in the same scholarityConfigId, excluding the current subject
      const existingSubject = await Subject.findOne({ name: req.body.name, scholarityConfigId: subject.scholarityConfigId, _id: { $ne: id } });
      if (existingSubject) {
        return res.status(400).json({ message: `Le nom de la matière "${req.body.name}" existe déjà, merci de saisir un autre nom !` });
      }

      subject.name = req.body.name;
      subject.instructors = req.body.instructors || subject.instructors;
      await subject.save();

      return res.status(200).json(subject);
    } catch (error) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  async deleteSubject(req, res) {
    const { id } = req.params;
    try {
        const subject = await Subject.findById(id);
        if (!subject) {
            return res.status(404).json({ message: "Matière non trouvée" });
        }

        // Finding the associated UniversityScholarityConfig by its ID
        const config = await CenterFormationConfig.findById(subject.scholarityConfigId);
        if (!config) {
            return res.status(404).json({ message: "ScholarityConfig not found" });
        }

        // Remove the subject from the associated config
        config.subjects.pull(subject._id);
        await config.save();

        // Remove the subjects_instructors field from any associated classes
        await Classe.updateMany(
            { 'subjects_instructors.subject': subject._id },
            { $pull: { 'subjects_instructors': { 'subject': subject._id } } }
        );

        // Finally, delete the subject
        await subject.deleteOne();

        res.status(200).json({ message: "Matière supprimée avec succès" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
},

  async getInstructorsBySubject(req, res) {
    const { subjectId } = req.params;
    try {
      const subject = await Subject.findById(subjectId).populate('instructors');
      if (!subject) return res.status(404).json({ message: 'Matière non trouvée' });
      res.status(200).json(subject.instructors);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  async getSubjectsByClasseAndStudent(req, res) {
    const { classId, userId } = req.params;
  
    try {
      const classe = await Classe.findById(classId).populate({
        path: 'subjects_instructors.subject',
      });
  
      if (!classe) {
        return res.status(404).json({ message: 'Classe non trouvée' });
      }
  
      // Filter subjects where the user is not listed as a blocked student
      const subjects = classe.subjects_instructors
        .filter(item => !item.blockedStudents.some(student => student.equals(userId)))
        .map(item => item.subject);
  
      res.status(200).json(subjects);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error', error: error.message });
    }
  },


  async  getSubjectsByInstructor(req, res) {
    const { instructorId } = req.params;
    try {
      const subjects = await Subject.find({ instructors: instructorId }).populate('instructors');
      res.status(200).json(subjects);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  },
  
  async getSubjectsByClasseAndInstructor(req, res) {
    const { classId, instructorId } = req.params;
    try {
      const classe = await Classe.findById(classId).populate('subjects_instructors.subject');
      if (!classe) {
        return res.status(404).json({ message: 'Classe not found' });
      }
      const subjects = classe.subjects_instructors
        .filter(item => String(item.instructor) === instructorId)
        .map(item => item.subject);
      res.status(200).json(subjects);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error'});
    }
  },
 
  async addBlockedStudentsToSubject(req, res) {
    const { classeId, subjectId } = req.params;
    const { blockedStudentIds } = req.body;

    try {
      const classe = await Classe.findById(classeId);
      if (!classe) {
        return res.status(404).json({ message: "Class not found" });
      }

      const subjectInstructor = classe.subjects_instructors.find(si => si.subject.toString() === subjectId);
      if (!subjectInstructor) {
        return res.status(404).json({ message: "Subject not found in the specified class" });
      }

      subjectInstructor.blockedStudents = blockedStudentIds;
      await classe.save();

      return res.status(200).json({ message: "Blocked students updated successfully", classe });
    } catch (error) {
      return res.status(500).json({ message: "Could not update blocked students: " + error.message });
    }
  },


  async getSubjectsByClassByRole(req, res) {
    const { classId, userId } = req.params;
  
    try {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      const classe = await Classe.findById(classId)
        .populate('subjects_instructors.subject')
        .populate('subjects_instructors.instructor');
      if (!classe) {
        return res.status(404).json({ message: 'Classe non trouvée' });
      }
  
      // Get subjects from Classe (local subjects)
      let subjects;
      if (user.role === 'instructor') {
        subjects = classe.subjects_instructors
          .filter(item => String(item.instructor._id) === userId)
          .map(item => ({
            type: 'local',
            subject: item.subject,
            instructor: item.instructor
          }));
      } else if (user.role === 'student') {
        subjects = classe.subjects_instructors
          .filter(item => !item.blockedStudents.some(student => student.equals(userId)))
          .map(item => ({
            type: 'local',
            subject: item.subject,
            instructor: item.instructor
          }));
      } else {
        subjects = classe.subjects_instructors.map(item => ({
          type: 'local',
          subject: item.subject,
          instructor: item.instructor
        }));
      }
  
      // Fetch shared subjects where classId is NOT in sharedWithClasses
      const sharedSubjects = await SharedSubject.find({
        sharedWithClasses: { $ne: classId },
        scholarityConfigId: classe.scholarityConfigId // Match scholarity config
      })
        .populate('originalSubject')
        .populate('instructor');
  
      // Merge local subjects with shared subjects
      const allSubjects = [
        ...subjects,
        ...sharedSubjects.map(shared => ({
          type: 'public', // To differentiate public shared subjects
        _id:shared._id,
        originalSubject: shared.originalSubject, // Original subject details
        name: shared.name, // Shared subject's name
        instructor: shared.instructor, // Instructor of the shared subject
        scholarityConfigId: shared.scholarityConfigId, // Scholarity config of the shared subject
        sharedWithClasses: shared.sharedWithClasses // Classes that don't have access
        }))
      ];
  
      res.status(200).json(allSubjects);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error', error: error.message });
    }
  },

// The shareSubject function
async shareSubject(req, res) {
  const { subjectId } = req.params; // Subject to be shared
  const { instructorId, scholarityConfigId,sharedWithClasses } = req.body; // Additional details

  try {
    // Find the original subject
    const originalSubject = await Subject.findById(subjectId);
    if (!originalSubject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Create a new shared subject, referencing the original
    const newSharedSubject = new SharedSubject({
      originalSubject: originalSubject._id, // Reference to the original subject
      name: originalSubject.name, // Copy the name
      instructor: instructorId || originalSubject.instructor, // Assign an instructor if provided
      scholarityConfigId: scholarityConfigId || originalSubject.scholarityConfigId, // Keep the same scholarity config if not provided
      sharedWithClasses: sharedWithClasses
    });

    // Save the shared subject
    await newSharedSubject.save();

    // Update lessons with the new sharedSubjectId
    await Lesson.updateMany(
      { subjectId: subjectId }, // Find all lessons with the original subjectId
      { $set: { sharedSubjectId: newSharedSubject._id } } // Update the sharedSubjectId
    );

    // Delete the original subject and its relations
    await deleteSubjectAndRelations(subjectId);

    res.status(200).json({ message: 'Subject shared and deleted successfully', sharedSubject: newSharedSubject });
  } catch (error) {
    console.error('Error sharing subject:', error); // Log the error for debugging
    res.status(500).json({ message: 'Error sharing subject', error: error.message });
  }
}

,


  async createSubjectsFromExcel(req, res) {
    try {
        const file = req.file;
        const { scholarityConfigId } = req.query;

        if (!file) {
            return res.status(400).json({ message: 'Le fichier est requis' });
        }

        if (!scholarityConfigId) {
            return res.status(400).json({ message: 'L\'identifiant de configuration de scolarité est requis' });
        }

        const workbook = xlsx.read(file.buffer, { type: 'buffer' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const subjectsData = xlsx.utils.sheet_to_json(worksheet);

        const existingSubjects = (await Subject.find({ scholarityConfigId })).map(subject => subject.name);
        for (const subjectData of subjectsData) {
            const { name, instructors } = subjectData;

            if (!name || !instructors) {
                return res.status(400).json({ message: 'Champs requis manquants dans les données Excel' });
            }

            const isDuplicate = comparerSansEspacesEtCases(name, existingSubjects);
            if (isDuplicate) {
                return res.status(400).json({ message: `La matière "${name}" existe déjà` });
            }
        }

        const createdSubjects = [];
        for (const subjectData of subjectsData) {
            const { name, instructors } = subjectData;

            const instructorEmails = instructors.split(',').map(instructor => instructor.trim());
            const instructorIds = await User.find({ email: { $in: instructorEmails } }).select('_id');

            if (instructorIds.length !== instructorEmails.length) {
                return res.status(400).json({ message: `Certains instructeurs non trouvés : ${instructors}` });
            }

            const newSubject = new Subject({
                name,
                instructors: instructorIds.map(instructor => instructor._id),
                scholarityConfigId
            });

            await newSubject.save();

            const config = await CenterFormationConfig.findById(scholarityConfigId);
            if (config) {
                config.subjects.push(newSubject._id);
                await config.save();
                createdSubjects.push(newSubject);
            } else {
                return res.status(404).json({ message: 'Configuration de scolarité introuvable' });
            }
        }

        if (createdSubjects.length === 0) {
            // Si aucune matière n'a été créée, retourner un message approprié
            return res.status(400).json({ message: 'Aucune matière n\'a été créée' });
        }

        res.status(200).json({ message: 'Matieres créées avec succès', createdSubjects });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur interne du serveur' });
    }
}


};
