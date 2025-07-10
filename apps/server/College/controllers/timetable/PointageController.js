const User = require("../../../global/models/User");
const Pointage = require("../../models/timetable/Pointage")
const moment = require('moment-timezone');

  /**
   * This method adds classes to the system.
   * @author Khouloud ben hlel
   * @param {object} req
   * @param {object} res
   * @returns
   */

module.exports = {

    async createPointage (req,res){
  try {
    const data = req.body

    const pointage = new Pointage(data)

    const savedPointage = await pointage.save()
    res.status(201).json({
      message: "Pointage created successfully!",
      data: savedPointage,
    })
  } catch (error) {
    res.status(500).json({
      message: "Error creating Pointage",
      error: error.message,
    })
  }
    },

    async  play (req,res){
      const {ScholarityConfigId} = req.body ;
      try {
            const now = moment().tz('Africa/Tunis');
            const pointage = new Pointage({
              userId: req.user._id,
              arrivalTime: now.format("DD/MM/YYYY HH:mm:ss"),
              listTimeSansPause: [
                {
                  startTime: now.format("DD/MM/YYYY HH:mm:ss"),
                  endTime: null,
                },
              ],
              ScholarityConfigId,
            });

            console.log(pointage);
            pointage.totalTime = "00:00:00";

            const savedPointage = await pointage.save();
            res.status(201).json({
              message: "Pointage created successfully!",
              data: savedPointage,
            });
            console.log(savedPointage);
          } catch (error) {
            res.status(500).json({
              message: "Error updating Pointage",
              error: error.message,
            });
          }
    },

    async  pause (req,res){
        try {
            const now = moment().tz('Africa/Tunis');
            const pointage = await Pointage.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

            if (!pointage) {
              return res.status(404).json({
                message: "Pointage not found",
              });
            }

            const lastTimeSansPause = pointage.listTimeSansPause[pointage.listTimeSansPause.length - 1];

            if (lastTimeSansPause.endTime === null) {
              lastTimeSansPause.endTime = now.format("DD/MM/YYYY HH:mm:ss");

              const startTime = moment.tz(lastTimeSansPause.startTime, "DD/MM/YYYY HH:mm:ss", 'Africa/Tunis');
              const endTime = moment.tz(lastTimeSansPause.endTime, "DD/MM/YYYY HH:mm:ss", 'Africa/Tunis');
              const duration = moment.duration(endTime.diff(startTime));

              lastTimeSansPause.duration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

              pointage.pauseTime.push({
                pauseStartTime: now.format("DD/MM/YYYY HH:mm:ss"),
                pauseEndTime: null,
              });
            } else {
              const lastPause = pointage.pauseTime[pointage.pauseTime.length - 1];
              lastPause.pauseEndTime = now.format("DD/MM/YYYY HH:mm:ss");

              const startTime = moment.tz(lastPause.pauseStartTime, "DD/MM/YYYY HH:mm:ss", 'Africa/Tunis');
              const endTime = moment.tz(lastPause.pauseEndTime, "DD/MM/YYYY HH:mm:ss", 'Africa/Tunis');
              const duration = moment.duration(endTime.diff(startTime));

              lastPause.pauseDuration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

              pointage.listTimeSansPause.push({
                startTime: now.format("DD/MM/YYYY HH:mm:ss"),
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
            pointage.endTime = now.format("DD/MM/YYYY HH:mm:ss");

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
    },

    async  stop (req,res){
        try {
            const now = moment().tz('Africa/Tunis');
            const pointage = await Pointage.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

            if (!pointage) {
              return res.status(404).json({
                message: "Pointage not found",
              });
            }

            let totalTimeSansPause = 0;
            const lastTimeSansPause = pointage.listTimeSansPause[pointage.listTimeSansPause.length - 1];

            if (lastTimeSansPause.endTime === null) {
              lastTimeSansPause.endTime = now.format("DD/MM/YYYY HH:mm:ss");

              const startTime = moment.tz(lastTimeSansPause.startTime, "DD/MM/YYYY HH:mm:ss", 'Africa/Tunis');
              const endTime = moment.tz(lastTimeSansPause.endTime, "DD/MM/YYYY HH:mm:ss", 'Africa/Tunis');
              const duration = moment.duration(endTime.diff(startTime));

              lastTimeSansPause.duration = moment.utc(duration.asMilliseconds()).format("HH:mm:ss");

              for (let timeSansPause of pointage.listTimeSansPause) {
                const [hours, minutes, seconds] = timeSansPause.duration.split(':').map(Number);
                const duration = moment.duration({ hours, minutes, seconds });
                totalTimeSansPause += duration.asMilliseconds();
              }

              pointage.totalTime = moment.utc(totalTimeSansPause).format("HH:mm:ss");
            }

            pointage.endTime = now.format("DD/MM/YYYY HH:mm:ss");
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
    },

    async  getAllPointages (req,res){
      const {limit, page, search, startTime, endTime, totalTime, validation}=req.query
        try {
            const {id} = req.params ;
               let query = { ScholarityConfigId: id };
            
                // Recherche par nom complet
                if (search) {
                  const users = await User.find({
                    $or: [
                      { firstName: { $regex: search, $options: "i" } },
                      { lastName: { $regex: search, $options: "i" } },
                      {
                        $expr: {
                          $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: search,
                            options: "i"
                          }
                        }
                      }
                    ]
                  }).select("_id");
            
                  const userIds = users.map(u => u._id);
                  query.userId = { $in: userIds };
                }
                // Recherche par heure de début
                if (startTime) {
                  query.arrivalTime = { $regex: startTime, $options: "i" };
                }
            
                // Recherche par heure de fin
                if (endTime) {
                  query.endTime = { $regex: endTime, $options: "i" };
                }
            
                // Recherche par temps total
                if (totalTime) {
                  query.totalTime = { $regex: totalTime, $options: "i" };
                }
            // Recherche par statut de validation
            if (validation && validation !== "all" && validation.trim()) {
              query.validation = validation; // Exact match for "Valide" or "Non valide"
            }
            const pointages = await Pointage.find(query).populate(
              "userId",
              "firstName lastName"
            ).skip((page - 1) * limit)
            .limit(limit);
            const totalPointages = await Pointage.countDocuments(query);


            res.status(200).json({
              message: "Pointage records retrieved successfully!",
              data: pointages,
              totalPages: Math.ceil(totalPointages / limit),
              currentPage: Number(page),
            })
          } catch (error) {
            res.status(500).json({
              message: "Error retrieving Pointage records",
              error: error.message,
            })
          }
    },

    async  getPointagesByUserId (req,res){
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
    },

    async  getLastPointagesByUserId (req,res){
        try {
            const pointage = await Pointage.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
            res.status(200).send(pointage)
          } catch (error) {
            res.status(500).json({
              message: "Error retrieving Pointage records for user",
              error: error.message,
            })
          }
    },

    async  updatePointageValidation (req,res){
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
    },
};
