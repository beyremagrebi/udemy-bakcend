const { ErrorResponse, SuccessResponse } = require("../../../utils/response");
const TimetableConfig = require ("../../models/timetable/TimetableConfig")
class TimetableConfigController {
  async getByFacility(req, res) {
    try {
      const timetableConfigs = await TimetableConfig.find({ ScholarityConfigId: req.params.facilityId });
      return res.json(new SuccessResponse(timetableConfigs));
    } catch (error) {
      return res.status(500).json(new ErrorResponse("Erreur interne du serveur", error));
    }
  }

  async create(req, res) {
    try {
      let body = req.body;

      if (!body?.ScholarityConfigId) {
        return res.status(400).json(new ErrorResponse("Facility is required"));
      }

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

      if (body.pauseList?.length > 0 && body.afternoon?.endTime) {
        let lastPause = body.pauseList[body.pauseList.length - 1];
        if (lastPause.end >= body.afternoon.endTime) {
          return res.status(400).json(new ErrorResponse("L'heure de fin de la dernière pause doit être inférieure à l'heure de fin de l'après-midi."));
        }
      }

      let pauseSet = new Set();
      for (let pause of body.pauseList || []) {
        let key = `${pause.start}-${pause.end}`;
        if (pauseSet.has(key)) {
          return res.status(400).json(new ErrorResponse("Les pauses en double ne sont pas autorisées."));
        }
        pauseSet.add(key);
      }

      const existing = await TimetableConfig.findOne({ name: body.name });
      if (existing) {
        return res.status(400).json(new ErrorResponse("Ce nom existe déjà"));
      }

      const model = new TimetableConfig(body);
      await model.save();

      return res.json(new SuccessResponse(model));
    } catch (error) {
      return res.status(500).json(new ErrorResponse("Erreur interne du serveur", error));
    }
  }
}

module.exports = new TimetableConfigController();
