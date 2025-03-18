const User = require("../../../global/models/User")
const {
  CenterFormationConfig,
} = require("../../../global/models/ScholarityConfig")
const Classe = require("../../models/Classe")

module.exports = {
  /**
   * This method deletes a specific class.
   * @author kamel fardi
   * @param {object} req
   * @param {object} res
   * @returns
   */
  async deleteClasse(req, res) {
    const user = req.user // Extracting the user from the request object
    const { id } = req.params // Extracting class ID from request parameters
    try {
      // if(user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin
      if (
        user.role !== "admin" &&
        user.role !== "company-admin" &&
        user.role !== "utilisateur"
      )
        return res
          .status(444)
          .json({ message: "You are not allowed to make this action" }) // Ensuring the user is an admin

      // Finding the class by its ID
      const classe = await Classe.findById(id)
      if (!classe) return res.status(404).json({ message: "Classe not found" }) // Handling if the class is not found

      // Finding related university scholarity config, periode, parcour, and students
      const config = await CenterFormationConfig.findById(
        classe.scholarityConfigId
      )
      if (!config)
        return res.status(404).json({ message: "Scholarity config not found" })
      const students = await User.find({ classe: classe._id })
      const instructors = await User.find({ _id: { $in: classe.instructors } })

      // Removing class reference from related objects and nullifying students' class references
      if (students.length > 0) {
        for (const std of students) {
          std.classe = null
          await std.save()
        }
      }
      // Removing class reference from related objects and nullifying instructors' class references
      if (instructors.length > 0) {
        for (const ins of instructors) {
          ins.classes.pull(classe._id)
          await ins.save()
        }
      }

      config && config.classes.pull(classe._id)
      config && (await config.save())

      // Deleting the class
      await classe.deleteOne()

      // Sending success response
      res.status(200).json({ message: "Classe is deleted successfully" })
    } catch (error) {
      console.log(error) // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" })
    }
  },
}
