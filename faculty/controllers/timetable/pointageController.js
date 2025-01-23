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
      arrivalTime: moment(new Date()).format("DD/MM/YYYY HH:mm:ss"),

      listTimeSansPause: [
        {
          startTime: moment(new Date()).format("DD/MM/YYYY HH:mm:ss"),
          endTime: null,
        },
      ],
      ScholarityConfigId : req.user.facility 
    })
    console.log(pointage)
    pointage.totalTime = "00:00:00"

    const savedPointage = await pointage.save()
    res.status(201).json({
      message: "Pointage created successfully!",
      data: savedPointage,
    })
  } catch (error) {
    res.status(500).json({
      message: "Error updating Pointage",
      error: error.message,
    })
  }
}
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
      // Set the endTime to the current date and time
      lastTimeSansPause.endTime = moment(new Date()).format("DD/MM/YYYY HH:mm:ss");

      // Calculate the duration
      const startTime = moment(lastTimeSansPause.startTime, "DD/MM/YYYY HH:mm:ss");
      const endTime = moment(lastTimeSansPause.endTime, "DD/MM/YYYY HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime));
     
      // Format duration as HH:mm:ss
      lastTimeSansPause.duration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

      // Add a new pause to the pauseTime array with the current start time
      pointage.pauseTime.push({
        pauseStartTime: moment(new Date()).format("DD/MM/YYYY HH:mm:ss"),
        pauseEndTime: null,
      });

    } else {
      // Set the pauseEndTime for the last pause
      const lastPause = pointage.pauseTime[pointage.pauseTime.length - 1];
      lastPause.pauseEndTime = moment(new Date()).format("DD/MM/YYYY HH:mm:ss");

      // Calculate the duration
      const startTime = moment(lastPause.pauseStartTime, "DD/MM/YYYY HH:mm:ss");
      const endTime = moment(lastPause.pauseEndTime, "DD/MM/YYYY HH:mm:ss");
      const duration = moment.duration(endTime.diff(startTime));

      // Format duration as HH:mm:ss
      lastPause.pauseDuration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

      // Add a new pause with the current start time
      pointage.listTimeSansPause.push({
        startTime: moment(new Date()).format("DD/MM/YYYY HH:mm:ss"),
        endTime: null
      });
    }

    // Calculate the total time without pause in milliseconds
    let totalTimeSansPause = 0;
    pointage.listTimeSansPause.forEach((time) => {
      if (time.duration) {
        const [hours, minutes, seconds] = time.duration.split(':').map(Number);
        totalTimeSansPause += (hours * 3600 + minutes * 60 + seconds) * 1000; // convert to milliseconds
      }
    });

    // Convert total time to seconds
    const compteurEnMillisecondes = totalTimeSansPause;
    const compteurEnSecondes = compteurEnMillisecondes / 1000;
    // Save compteurEnSecondes to the database
    pointage.compteurEnSecondes = compteurEnSecondes;

    // Update the total time in the pointage record
    pointage.totalTime = moment.utc(totalTimeSansPause).format("HH:mm:ss");
    pointage.endTime = moment(new Date()).format("DD/MM/YYYY HH:mm:ss");
     
    const savedPointage = await pointage.save();
    res.status(201).json({
      message: "Pointage updated successfully!",
      data: savedPointage,
      compteurEnSecondes: compteurEnSecondes // Render the total time in seconds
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
      })
    }
    let totalTimeSansPause = 0
    const lastTimeSansPause =
      pointage.listTimeSansPause[pointage.listTimeSansPause.length - 1]
    if (lastTimeSansPause.endTime === null) {
      // Set the endTime to the current date and time
      lastTimeSansPause.endTime = moment(new Date()).format(
        "DD/MM/YYYY HH:mm:ss"
      )

      // Calculate the duration
      const startTime = moment(
        lastTimeSansPause.startTime,
        "DD/MM/YYYY HH:mm:ss"
      )
      const endTime = moment(lastTimeSansPause.endTime, "DD/MM/YYYY HH:mm:ss")
      const duration = moment.duration(endTime.diff(startTime))

      // Format duration as HH:mm:ss
      lastTimeSansPause.duration = moment
        .utc(duration.asMilliseconds())
        .format("HH:mm:ss")


      for (let timeSansPause of pointage.listTimeSansPause) {
        // Split "HH:mm:ss" duration into [HH, mm, ss]
        const durationParts = timeSansPause.duration.split(":")

        // Convert each duration to milliseconds and add to the total
        const duration = moment.duration({
          hours: parseInt(durationParts[0], 10),
          minutes: parseInt(durationParts[1], 10),
          seconds: parseInt(durationParts[2], 10),
        })

        totalTimeSansPause += duration.asMilliseconds()
      }

      pointage.totalTime = moment.utc(totalTimeSansPause).format("HH:mm:ss")
    }

    pointage.endTime = moment(new Date()).format("DD/MM/YYYY HH:mm:ss")
    // Convert total time to seconds
    const compteurEnMillisecondes = totalTimeSansPause;
    const compteurEnSecondes = compteurEnMillisecondes / 1000;

    // Save compteurEnSecondes to the database
    pointage.compteurEnSecondes = compteurEnSecondes;
    
    const savedPointage = await pointage.save()
    res.status(201).json({
      message: "Pointage Updating successfully!",
      data: savedPointage,
      compteurEnSecondes: compteurEnSecondes  

    })
  } catch (error) {
    res.status(500).json({
      message: "Error updating Pointage",
      error: error.message,
    })
  }
}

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
