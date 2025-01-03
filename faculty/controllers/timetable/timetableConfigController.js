const BaseController = require("../../../utils/baseController")
const TimetableConfig = require("../../models/timetable/TimetableConfig")
const TimetableHelper = require("../../helpers/TimetableHelper")
const { ErrorResponse, SuccessResponse } = require("../../../utils/response")
const moment = require("moment")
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

  getByFacility = async (req, res) => {
    const query = this.Model.find({ ScholarityConfigId: req.params.facilityId })

    if (this.options.populate !== "") query.populate(this.options.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  create = async (req, res) => {
    let body = req.body

    if (!req.body?.ScholarityConfigId) {
      return res.status(400).json(new ErrorResponse("Facility is required"))
    }

    if (this.options.preSave) {
      const error = await this.options.preSave(body)
      if (error) return res.status(400).json(new ErrorResponse(error))
    }

    const model = await new this.Model(req.body).save()

    if (this.options.postSave) await this.options.postSave(model)

    return res.json(new SuccessResponse(model))
  }

  timeRange = async (req, res) => {
    const { today } = req.query;
        try {
          const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const formattedToday = daysOfWeek[moment(today, "DD/MM/YYYY").day()];
      const { id } = req.params
      console.log("formattedToday",formattedToday) 

      const timetableConfig = await TimetableConfig.findOne({ MainPlanning: id })
      const workingDay = timetableConfig.workingDays.find(day => day.day === formattedToday);

      console.log("timetableConfig",timetableConfig)
      console.log("timetableConfig.workingDays[today]",workingDay)
      const timeslots = TimetableHelper.calculateDayTimeSlots(workingDay, timetableConfig);
      console.log("timeslots",timeslots)
      return res.json(timeslots)
    } catch (error) {
      console.log(error)
      return res.status(400).json(error)
    }
  }
}

module.exports = new TimetableConfigController()