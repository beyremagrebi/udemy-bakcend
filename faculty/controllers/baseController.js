const { SuccessResponse, ErrorResponse } = require("../../utils/response")

class BaseController {
  constructor(Model, populate = "", hasImage = false) {
    this.Model = Model
    this.populate = populate
    this.hasImage = hasImage
  }

  getAll = async (req, res) => {
    const query = this.Model.find().sort({ createdAt: -1 })

    if (this.populate !== "") query.populate(this.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  getById = async (req, res) => {
    const query = this.Model.findById(req.params.id)

    if (this.populate !== "") query.populate(this.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  create = async (req, res) => {
    const model = req.body

    if (this.hasImage && req.file) {
      model.imageFilename = req.file.filename
    }

    return res.json(new SuccessResponse(await new this.Model(model).save()))
  }

  update = async (req, res) => {
    const model = req.body

    const existingModel = await this.Model.findById(model._id)

    if (this.hasImage && req.file) {
      model.imageFilename = req.file.filename
    }

    existingModel.updateOne(model).then(async () => {
      // TODO Delete photo if (oldPhoto)
      return res.json(new SuccessResponse(await this.Model.findById(model._id)))
    })
  }

  delete = async (req, res) => {
    await this.Model.findByIdAndDelete(req.params.id).then(async result => {
      if (result) {
        if (this.hasImage) {
          if (result.imageFilename) {
            // TODO Delete photo
          }
        }

        return res.json(new SuccessResponse("Success"))
      } else {
        return res.status(400).json(
          new ErrorResponse("Element not found"),
        )
      }
    })
  }

  deleteAll = async (req, res) => {
    await this.Model.deleteMany({}).then(() => {
      return res.json(new SuccessResponse("Success"))
    })
  }
}

module.exports = BaseController