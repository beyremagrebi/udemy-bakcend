const {MessageResponse, SingleResponse} = require("../../utils/response");

class BaseController {
    constructor(Model, populate = "", hasImage = false) {
        this.Model = Model;
        this.populate = populate;
        this.hasImage = hasImage;
    }

    baseController(handler) {
        return async (req, res) => {
            try {
                return res.status(200).json(await handler(req));
            } catch (error) {
                return this.handleError(res, error);
            }
        };
    }

    handleError(res, error) {
        console.log(error);
        return res.status(400).json(new MessageResponse(error.message));
    }

    getAll = this.baseController(async () => {
        const query = this.Model.find().sort({createdAt: -1});

        if (this.populate !== "") query.populate(this.populate);

        return new SingleResponse(await query.exec());
    })

    getById = this.baseController(async (req) => {
        const query = this.Model.findById(req.query._id);

        if (this.populate !== "") query.populate(this.populate);

        return new SingleResponse(await query.exec());
    })

    create = this.baseController(async (req) => {
        const model = req.body;

        if (this.hasImage && req.file) {
            model.imageFilename = req.file.filename
        }

        return new SingleResponse(await new this.Model(model).save());
    })

    update = this.baseController(async (req) => {
        const model = req.body;

        console.log(req.body)

        const existingModel = await this.Model.findById(model._id)
        let oldPhoto

        if (this.hasImage && req.file) {
            model.imageFilename = req.file.filename
            oldPhoto = existingModel.imageFilename
        }

        existingModel.updateOne(model).then(async _ => {
            if (oldPhoto) // TODO Delete photo

                return new SingleResponse(await this.Model.findById(model._id));
        })
    });

    delete = this.baseController(async (req) => {
        await this.Model.findByIdAndDelete(req.query._id).then(async result => {
            if (result) {
                if (this.hasImage) {
                    if (result.imageFilename) {
                        // TODO Delete photo
                    }
                }

                return new MessageResponse("Success")
            } else {
                throw new MessageResponse("Element not found");
            }
        })
    });

    deleteAll = this.baseController(async () => {
        await this.Model.deleteMany({}).then(async result => {
            return new MessageResponse("Success")
        })
    });
}

module.exports = BaseController;