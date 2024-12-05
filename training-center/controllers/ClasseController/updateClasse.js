const User = require("../../../global/models/User")
const Classe = require("../../models/Classe")
const Lesson = require("../../models/Lesson")
module.exports = {
  /**
   * This method updates classes in the system.
   * @author kamel fardi
   * @param {object} req
   * @param {object} res
   * @returns
   */
  async updateClasse(req, res) {
    const user = req.user // Extracting the user from the request object
    const { id } = req.params // Extracting class ID from request parameters
    try {
      if (
        user.role !== "admin" &&
        user.role !== "company-admin" &&
        user.role !== "utilisateur"
      )
        return res
          .status(404)
          .json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

      // Finding the class by its ID
      const classe = await Classe.findById(id)
      if (!classe) return res.status(404).json({ message: "Classe not found" }) // Handling if the class is not found

      // Checking if the name is provided and not empty
      if (req.body.name && req.body.name === "")
        return res.status(400).json({ message: "Name is required" })

      let duplicateNameFound = false // Flag to track duplicate class names
      // Finding other classes with the same scholarityConfigId to check for duplicate names
      const otherClasses = await Classe.find({
        scholarityConfigId: classe.scholarityConfigId,
      })
      otherClasses.forEach((cls) => {
        if (
          cls.name.toLowerCase() === req.body.name.toLowerCase() &&
          cls._id.toString() !== id
        )
          duplicateNameFound = true
      })
      if (duplicateNameFound)
        return res.status(400).json({
          message: `Le nom de la classe "${req.body.name}" existe dejà, merci de saisir un autre nom !`,
        }) // Handling if duplicate name is found

      classe.name = req.body.name
      if (
        req.body.subjects_instructors &&
        req.body.subjects_instructors.length > 0
      ) {
        //checking for duplicated subjects in the same class
        const subjects = req.body.subjects_instructors.map((si) => si.subject)
        const uniqueSubjects = new Set(subjects)
        if (uniqueSubjects.size !== subjects.length) {
          return res.status(400).json({
            message:
              "Duplicate subjects are not allowed in subjects_instructors.",
          })
        }
        //delete old classes form instructors and subjects
        for (const subjectInstructor of classe.subjects_instructors) {
          const instructor = await User.findById(subjectInstructor.instructor)
          if (instructor) {
            instructor.classes.pull(id)
            await instructor.save()
          }
        }

        for (const subjectInstructor of req.body.subjects_instructors) {
          const lesson = await Lesson.findOne({
            subjectId: subjectInstructor.subject,
            classeId: id,
          })
          if (lesson) {
            lesson.instructorId = subjectInstructor.instructor
            lesson.save()
          }
          const instructor = await User.findById(subjectInstructor.instructor)
          instructor.classes.push(id)
          await instructor.save()
        }
        classe.subjects_instructors = req.body.subjects_instructors
      }

      // Checking if the startDate is provided and not empty
      if (req.body.startDate && req.body.startDate !== "")
        classe.startDate = req.body.startDate
      // Checking if the endDate is provided and not empty
      if (req.body.endDate && req.body.endDate !== "")
        classe.endDate = req.body.endDate
      // Saving the updated class
      await classe.save()
      // Sending success response
      res.status(200).json(classe)
    } catch (error) {
      console.log(error) // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
    }
  },

  async updateStudentInClasse(req, res) {
    const user = req.user // Extracting the user from the request object
    const { id } = req.params // Extracting class ID from request parameters
    const { studentsToAdd, studentsToDelete } = req.body // Extracting students to add and delete from request body

    try {
      // Uncomment the following line to ensure only admins can make this action
      // if(user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" });
      if (
        user.role !== "admin" &&
        user.role !== "company-admin" &&
        user.role !== "utilisateur"
      )
        return res
          .status(404)
          .json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

      // Finding the class by its ID
      const classe = await Classe.findById(id)
      if (!classe) return res.status(404).json({ message: "Classe not found" })

      // Removing students from the class
      if (studentsToDelete && studentsToDelete.length > 0) {
        for (let studentId of studentsToDelete) {
          const student = await User.findById(studentId)
          if (student) {
            student.classes = student.classes.filter(
              (classId) => classId.toString() !== id
            )
            await student.save()
            classe.students.pull(student._id)
            // Remove student from blockedStudents in each subject
            classe.subjects_instructors.forEach((subjectInstructor) => {
              subjectInstructor.blockedStudents.pull(student._id)
            })
            await classe.save()
          }
        }
      }

      // Adding students to the class
      if (studentsToAdd && studentsToAdd.length > 0) {
        for (const studentId of studentsToAdd) {
          const student = await User.findById(studentId)
          if (!student)
            return res.status(404).json({ message: "Student not found" })
          if (!student.classes.includes(classe._id)) {
            student.classes.push(classe._id)
          }
          await student.save()
          if (!classe.students.includes(student._id)) {
            classe.students.push(student._id)
          }
          await classe.save()
        }
      }

      // Sending success response
      res.status(200).json({ message: "Classe updated successfully", classe })
    } catch (error) {
      console.log(error) // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }) // Sending a generic internal server error response
    }
  },
}
