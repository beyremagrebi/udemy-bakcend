const SharedSubject = require("../models/SharedSubject")
const {
  CenterFormationConfig,
} = require("../../global/models/ScholarityConfig")

module.exports = {
  // Create a new shared subject
  async createSharedSubject(req, res) {
    const { name, instructor, sharedWithClasses, isPaid, price } = req.body
    const scholarityConfigId = req.query.scholarityConfigId

    if (!scholarityConfigId) {
      return res.status(400).json({ message: "scholarityConfigId is required" })
    }

    try {
      const user = req.user
      if (!user) {
        return res
          .status(403)
          .json({
            message: "Vous n'êtes pas autorisé à effectuer cette action",
          })
      }

      if (!name) {
        return res.status(400).json({ message: "Name is required" })
      }

      // Check if a shared subject with the same name already exists
      const existingSharedSubject = await SharedSubject.findOne({ name })
      if (existingSharedSubject) {
        return res
          .status(400)
          .json({
            message: `Le nom de la matière "${name}" existe déjà, merci de saisir un autre nom !`,
          })
      }

      // Create the new shared subject
      const newSharedSubject = new SharedSubject({
        name,
        instructor,
        scholarityConfigId,
        sharedWithClasses: sharedWithClasses || [],
        isPaid: isPaid || false, // Default to free if not specified
        price: isPaid ? price || 1 : 1, // Set price only if the subject is paid
      })

      const savedSharedSubject = await newSharedSubject.save()

      // Update the scholarity configuration with the new shared subject
      const config = await CenterFormationConfig.findById(scholarityConfigId)
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" })
      }

      config.sharedSubjects.push(savedSharedSubject._id)
      await config.save()

      return res
        .status(200)
        .json({
          message: "Shared subject created successfully",
          savedSharedSubject,
        })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  },

  // Get a single shared subject by its ID
  async getOneSharedSubject(req, res) {
    const { id } = req.params
    try {
      const sharedSubject = await SharedSubject.findById(id).populate(
        "instructor sharedWithClasses"
      )
      if (!sharedSubject) {
        return res.status(404).json({ message: "Shared subject not found" })
      }
      res.status(200).json(sharedSubject)
    } catch (error) {
      res.status(500).json({ message: "Internal server error" })
    }
  },

  // Get all shared subjects for a specific scholarityConfigId
  async getAllSharedSubjects(req, res) {
    const { scholarityConfigId } = req.params
    try {
      const sharedSubjects = await SharedSubject.find({
        scholarityConfigId,
      }).populate("instructor")
      res.status(200).json(sharedSubjects)
    } catch (error) {
      res.status(500).json({ message: "Internal server error" })
    }
  },

  // Update a shared subject by its ID
  async updateSharedSubject(req, res) {
    const { id } = req.params
    const { name, instructor, sharedWithClasses, isPaid, price } = req.body

    try {
      if (!name) {
        return res.status(400).json({ message: "Name is required" })
      }

      const sharedSubject = await SharedSubject.findById(id)
      if (!sharedSubject) {
        return res.status(404).json({ message: "Shared subject not found" })
      }

      // Check if the new name already exists
      const existingSharedSubject = await SharedSubject.findOne({
        name,
        _id: { $ne: id },
      })
      if (existingSharedSubject) {
        return res
          .status(400)
          .json({ message: `The name "${name}" already exists` })
      }

      // Update shared subject fields
      sharedSubject.name = name
      sharedSubject.instructor = instructor || sharedSubject.instructor
      sharedSubject.sharedWithClasses =
        sharedWithClasses || sharedSubject.sharedWithClasses
      sharedSubject.isPaid =
        isPaid !== undefined ? isPaid : sharedSubject.isPaid
      sharedSubject.price = isPaid ? price || sharedSubject.price : 0 // Update price only if paid

      await sharedSubject.save()

      return res.status(200).json(sharedSubject)
    } catch (error) {
      res.status(500).json({ message: "Internal server error" })
    }
  },

  // Delete a shared subject by its ID
  async deleteSharedSubject(req, res) {
    const { id } = req.params
    try {
      const sharedSubject = await SharedSubject.findById(id)
      if (!sharedSubject) {
        return res.status(404).json({ message: "Shared subject not found" })
      }

      // Remove shared subject from associated configurations
      const config = await CenterFormationConfig.findById(
        sharedSubject.scholarityConfigId
      )
      if (config) {
        config.sharedSubjects.pull(sharedSubject._id)
        await config.save()
      }

      await sharedSubject.deleteOne()
      res.status(200).json({ message: "Shared subject deleted successfully" })
    } catch (error) {
      res.status(500).json({ message: "Internal server error" })
    }
  },

  // Get all shared subjects for a specific scholarityConfigId, with optional isPaid filter
  async getSharedSubjectsByIsPaid(req, res) {
    const { isPaid } = req.query
    const { scholarityConfigId , limit, page} = req.query

    // Check if isPaid and scholarityConfigId are provided
    if (isPaid === undefined) {
      return res
        .status(400)
        .json({ message: '"isPaid" query parameter is required' })
    }

    const parsedLimit = parseInt(limit, 10);
    const parsedPage = parseInt(page, 10);
  
    if (!scholarityConfigId) {
      return res
        .status(400)
        .json({ message: '"scholarityConfigId" query parameter is required' })
    }

    try {
      const filter = {
        isPaid: isPaid === 'true',
        scholarityConfigId
      };
      // Fetch subjects based on isPaid value and scholarityConfigId
      const sharedSubjects = await SharedSubject.find(filter)
      .populate('instructor') // you can change fields as needed
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit)
      .lean();

      const total = await SharedSubject.countDocuments(filter);

      return res.status(200).json({
        data:sharedSubjects,
        totalPages: Math.ceil(total / parsedLimit),
        currentPage: parsedPage,
      })
    } catch (error) {
      return res.status(500).json({ message: "Internal server error" })
    }
  },
}
