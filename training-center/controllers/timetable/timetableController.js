const BaseController = require("../../../utils/baseController")
const Timetable = require("../../models/timetable/Timetable")

class TimetableController extends BaseController {
  constructor() {
    super(
      Timetable,
      {
        populate: "class",
        hasImage: false,
      },
    )
  }
}

module.exports = new TimetableController()