const BaseController = require("../../../utils/baseController")
const TimetableConfig = require("../../models/timetable/TimetableConfig")

class TimetableConfigController extends BaseController {
  constructor() {
    super(
      TimetableConfig,
      {
        populate: "",
        hasImage: false,
      },
    )
  }
}

module.exports = new TimetableConfigController()