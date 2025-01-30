const Pointage = require("../../models/timetable/Pointage")
const moment = require("moment")

// const createPointage = async (req, res) => {
//   try {
//     const data = req.body

//     const pointage = new Pointage(data)

//     const savedPointage = await pointage.save()
//     res.status(201).json({
//       message: "Pointage created successfully!",
//       data: savedPointage,
//     })
//   } catch (error) {
//     res.status(500).json({
//       message: "Error creating Pointage",
//       error: error.message,
//     })
//   }
// }

const updatePointageValidation = async (req, res) => {
  try {
    const { id } = req.params
    const { validation } = req.body

    const updatedPointage = await Pointage.findByIdAndUpdate(
      id,
      {
        validation: validation,
      },
      { new: true }
    )

    if (!updatedPointage) {
      return res.status(404).json({
        message: "Pointage not found",
      })
    }

    res.status(200).json({
      message: "Pointage updated successfully!",
      data: updatedPointage,
    })
  } catch (error) {
    res.status(500).json({
      message: "Error updating Pointage",
      error: error.message,
    })
  }
}

const play = async (req, res) => {
  try {

    const pointage = new Pointage({
      userId: req.user._id,
      arrivalTime: moment.utc().format("DD/MM/YYYY HH:mm:ss"),
      listTimeSansPause: [
        {
          startTime: moment.utc().format("DD/MM/YYYY HH:mm:ss"),
          endTime: null,
        },
      ],
      ScholarityConfigId: req.user.facility,
    });

    console.log(pointage);
    pointage.totalTime = "00:00:00";

    const savedPointage = await pointage.save();
    res.status(201).json({
      message: "Pointage created successfully!",
      data: savedPointage,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating Pointage",
      error: error.message,
    });
  }
};

const pause = async (req, res) => {
  try {
    const pointage = await Pointage.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    if (!pointage) {
      return res.status(404).json({
        message: "Pointage not found",
      });
    }

    const lastTimeSansPause = pointage.listTimeSansPause[pointage.listTimeSansPause.length - 1];

    if (lastTimeSansPause.endTime === null) {
      lastTimeSansPause.endTime = moment.utc().format("DD/MM/YYYY HH:mm:ss");

      const startTime = moment.utc(Pointage.lastTimeSansPause.startTime, "DD/MM/YYYY HH:mm:ss");
      const endTime = moment.utc(lastTimeSansPause.endTime, "DD/MM/YYYY HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime));

      lastTimeSansPause.duration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

      pointage.pauseTime.push({
        pauseStartTime: moment.utc().format("DD/MM/YYYY HH:mm:ss"),
        pauseEndTime: null,
      });
    } else {
      const lastPause = pointage.pauseTime[pointage.pauseTime.length - 1];
      lastPause.pauseEndTime = moment.utc().format("DD/MM/YYYY HH:mm:ss");

      const startTime = moment.utc(lastPause.pauseStartTime, "DD/MM/YYYY HH:mm:ss");
      const endTime = moment.utc(lastPause.pauseEndTime, "DD/MM/YYYY HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime));

      lastPause.pauseDuration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

      pointage.listTimeSansPause.push({
        startTime: moment.utc().format("DD/MM/YYYY HH:mm:ss"),
        endTime: null,
      });
    }

    let totalTimeSansPause = 0;
    pointage.listTimeSansPause.forEach((time) => {
      if (time.duration) {
        const [hours, minutes, seconds] = time.duration.split(':').map(Number);
        totalTimeSansPause += (hours * 3600 + minutes * 60 + seconds) * 1000;
      }
    });

    const compteurEnMillisecondes = totalTimeSansPause;
    const compteurEnSecondes = compteurEnMillisecondes / 1000;
    pointage.compteurEnSecondes = compteurEnSecondes;

    pointage.totalTime = moment.utc(totalTimeSansPause).format("HH:mm:ss");
    pointage.endTime = moment.utc().format("DD/MM/YYYY HH:mm:ss");

    const savedPointage = await pointage.save();
    res.status(201).json({
      message: "Pointage updated successfully!",
      data: savedPointage,
      compteurEnSecondes: compteurEnSecondes,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating Pointage",
      error: error.message,
    });
  }
};

const stop = async (req, res) => {
  try {
    const pointage = await Pointage.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    if (!pointage) {
      return res.status(404).json({
        message: "Pointage not found",
      });
    }

    let totalTimeSansPause = 0;
    const lastTimeSansPause = pointage.listTimeSansPause[pointage.listTimeSansPause.length - 1];

    if (lastTimeSansPause.endTime === null) {
      lastTimeSansPause.endTime = moment.utc().format("DD/MM/YYYY HH:mm:ss");

      const startTime = moment.utc(lastTimeSansPause.startTime, "DD/MM/YYYY HH:mm:ss");
      const endTime = moment.utc(lastTimeSansPause.endTime, "DD/MM/YYYY HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime));

      lastTimeSansPause.duration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

      for (let timeSansPause of pointage.listTimeSansPause) {
        const durationParts = timeSansPause.duration.split(":");
        const duration = moment.duration({
          hours: parseInt(durationParts[0], 10),
          minutes: parseInt(durationParts[1], 10),
          seconds: parseInt(durationParts[2], 10),
        });

        totalTimeSansPause += duration.asMilliseconds();
      }

      pointage.totalTime = moment.utc(totalTimeSansPause).format("HH:mm:ss");
    }

    pointage.endTime = moment.utc().format("DD/MM/YYYY HH:mm:ss");

    const compteurEnMillisecondes = totalTimeSansPause;
    const compteurEnSecondes = compteurEnMillisecondes / 1000;
    pointage.compteurEnSecondes = compteurEnSecondes;

    const savedPointage = await pointage.save();
    res.status(201).json({
      message: "Pointage updated successfully!",
      data: savedPointage,
      compteurEnSecondes: compteurEnSecondes,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating Pointage",
      error: error.message,
    });
  }
};

const getAllPointages = async (req, res) => {
  try {
    const {id} = req.params ;
    const pointages = await Pointage.find({ScholarityConfigId:id}).populate(
      "userId",
      "firstName lastName"
    )

    res.status(200).json({
      message: "Pointage records retrieved successfully!",
      data: pointages,
    })
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving Pointage records",
      error: error.message,
    })
  }
}

const getPointagesByUserId = async (req, res) => {
  try {
    const { userId } = req.params
    const pointagesByUserId = await Pointage.find({ userId: userId })
    res.status(200).send(pointagesByUserId)
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving Pointage records for user",
      error: error.message,
    })
  }
}


const getLastPointagesByUserId = async (req, res) => {
  try {
    const pointage = await Pointage.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).send(pointage)
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving Pointage records for user",
      error: error.message,
    })
  }
}

module.exports = {
  updatePointageValidation,
  play,
  pause,
  stop,
  getAllPointages,
  getPointagesByUserId,
  getLastPointagesByUserId
}
