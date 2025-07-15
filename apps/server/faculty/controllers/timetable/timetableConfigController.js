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
        preSave: async function (body) {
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
    const { isNightClasses, day, search } = req.query;
    const query = this.Model.find({ ScholarityConfigId: req.params.facilityId })
    if (search) {
      query.where('name').regex(new RegExp(search, 'i')); // Recherche insensible à la casse
    }
    if (isNightClasses === 'true' || isNightClasses === 'false') {
      query.where('isNightClasses').equals(isNightClasses === 'true');
    }
    if (day) {
      query.where('workingDays').elemMatch({
        day,
        $or: [
          { morning: true },
          { afternoon: true }
        ]
      });
    }
    if (this.options.populate !== "") query.populate(this.options.populate)

    return res.json(new SuccessResponse(await query.exec()))
  }

  create = async (req, res) => {
    let body = req.body;

    if (!body?.ScholarityConfigId) {
      return res.status(400).json(new ErrorResponse("Facility is required"));
    }

    // Validate morning and afternoon time constraints
    if (body.morning?.endTime && body.afternoon?.startTime) {
      if (body.afternoon.startTime !== body.morning.endTime) {
        return res.status(400).json(new ErrorResponse("L'heure de début de l'après-midi doit être égale à l'heure de fin du matin."));
      }
    }

    if (body.afternoon?.startTime && body.afternoon?.endTime) {
      if (body.afternoon.endTime <= body.afternoon.startTime) {
        return res.status(400).json(new ErrorResponse("L'heure de fin de l'après-midi doit être après l'heure de début."));
      }
    }

    // Vérifier que la dernière pause finit avant la fin de l'après-midi
    if (body.pauseList?.length > 0 && body.afternoon?.endTime) {
      let lastPause = body.pauseList[body.pauseList.length - 1];
      if (lastPause.end >= body.afternoon.endTime) {
        return res.status(400).json(new ErrorResponse("L'heure de fin de la dernière pause doit être inférieure à l'heure de fin de l'après-midi."));
      }
    }

    // Vérifier les pauses en double
    let pauseSet = new Set();
    for (let pause of body.pauseList || []) {
      let key = `${pause.start}-${pause.end}`;
      if (pauseSet.has(key)) {
        return res.status(400).json(new ErrorResponse("Les pauses en double ne sont pas autorisées."));
      }
      pauseSet.add(key);
    }

    if (this.options.preSave) {
      const error = await this.options.preSave(body);
      if (error) return res.status(400).json(new ErrorResponse(error));
    }

    const model = await new this.Model(body).save();

    if (this.options.postSave) await this.options.postSave(model);

    return res.json(new SuccessResponse(model));
  };


  timeRange = async (req, res) => {
    const { today } = req.query;
    try {
      const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const formattedToday = daysOfWeek[moment(today, "DD/MM/YYYY").day()];
      const { id } = req.params

      const timetableConfig = await TimetableConfig.findOne({ MainPlanning: id })
      const workingDay = timetableConfig?.workingDays.find(day => day?.day === formattedToday);
      const timeslots = TimetableHelper.calculateDayTimeSlots(workingDay, timetableConfig);
      console.log("timeslots", timeslots)
      return res.json(timeslots)
    } catch (error) {
      console.log(error)
      return res.status(400).json(error)
    }
  }
}

module.exports = new TimetableConfigController()