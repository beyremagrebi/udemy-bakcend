const { SuccessResponse, ErrorResponse } = require("./response")

class BaseController {
  constructor(Model, options = {}) {
    
    // Mongoose Model
    this.Model = Model

    /// OPTIONS ///
    // populate : string - indicate tge fields to populate
    // hasImage : boolean - indicate if the model has an image or not
    // preSave :
    // postSave :
    this.options = options
  }

  getAll = async (req, res) => {
    const query = this.Model.find().sort({ createdAt: -1 })

    if (this.options.populate !== "") query.populate(this.options.populate)
    return res.json(new SuccessResponse(await query.exec()))
  }

  getById = async (req, res) => {
    const query = this.Model.findById(req.query._id)

    if (this.options.populate !== "") query.populate(this.options.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  create = async (req, res) => {
    const body = req.body

    if (this.options.preSave) {
      const error = await this.options.preSave(body)
      if (error) return res.status(400).json(new ErrorResponse(error))
    }

    const model = await new this.Model(req.body).save()

    if (this.options.postSave) await this.options.postSave(model)

    return res.json(new SuccessResponse(model))
  }

  createMany = async (req, res) => {
    const body = req.body

    if (this.options.preSave) {
      for (let element of body) {
        const error = await this.options.preSave(element)
        if (error) return res.status(400).json(new ErrorResponse(error))
      }
    }

    const models = await this.Model.insertMany(body)

    if (this.options.postSave) {
      for (let model of models) await this.options.postSave(model)
    }

    return res.json(new SuccessResponse(models))
  }

  update = async (req, res) => {
    let body = req.body

    if (body._id == null) body._id = req.query._id

    const existingModel = await this.Model.findById(body._id)

    if (!existingModel) {
      return res.status(400).json(new ErrorResponse("Element not found"))
    }

    if (this.options.preSave) {
      const error = await this.options.preSave(body, existingModel)
      if (error) return res.status(400).json(new ErrorResponse(error))
    }

    await existingModel.updateOne(body)
    const model = await this.Model.findById(existingModel._id)

    if (this.options.postSave) await this.options.postSave(model)

    return res.json(new SuccessResponse(model))
  }

  delete = async (req, res) => {
    await this.Model.findByIdAndDelete(req.query._id).then(async result => {
      if (result) {
        return res.json(new SuccessResponse("Success"))
      } else {
        return res.status(400).json(
          new ErrorResponse("Element not found"),
        )
      }
    })
  }

  deleteAll = async (req, res) => {
    let models = await this.Model.find()
    for (let model of models) await this.Model.findByIdAndDelete(model._id)
    return res.json(new SuccessResponse("Success"))
  }
}

module.exports = BaseController
