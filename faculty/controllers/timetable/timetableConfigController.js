const BaseController = require("../../../utils/baseController")
const TimetableConfig = require("../../models/timetable/TimetableConfig")

class TimetableConfigController extends BaseController {
  constructor() {
    super(
      TimetableConfig,
      {
        preSave: async function(body) {
          const existing = await TimetableConfig.find({ name: body.name })
          if (existing.length !== 0) return "This name already exist"

          return null
        },
        populate: "",
        hasImage: false,
      },
    )
  }
}

module.exports = new TimetableConfigController()