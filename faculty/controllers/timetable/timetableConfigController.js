const BaseController = require("../../../utils/baseController")
const TimetableConfig = require("../../models/timetable/TimetableConfig")

class TimetableConfigController extends BaseController {
  constructor() {
    super(
      TimetableConfig,
      {
        preSave: async function(body) {
          const existing = await TimetableConfig.find({ name: body.name, _id: { $ne: body._id } })
          if (existing.length !== 0 && (!body._id || existing[0]._id.toString() !== body._id.toString())) {
            return "Ce nom existe déjà"
          }

          return null
        },
        populate: "",
        hasImage: false,
      },
    )
  }
}

module.exports = new TimetableConfigController()