const TimeTableSettings = require("../../../../models/scholarity/faculty/emploie/timeTableSettings");

const addTimeTableSettings = async function (req, res) {
  const {
    name,
    startDate,
    endDate,
    startDay,
    endDay,
    morningStart,
    morningEnd,
    afternoonStart,
    afternoonEnd,
    sessionTime,
    pause,
    selectedDay,
    selectedDaySession,
  } = req.body;

  try {
    let TimeTable = await TimeTableSettings.create({
      name: name,
      startDate: startDate,
      endDate: endDate,
      startDay: startDay,
      endDay: endDay,
      morningStart: morningStart,
      morningEnd: morningEnd,
      afternoonStart: afternoonStart,
      afternoonEnd: afternoonEnd,
      sessionTime: sessionTime,
      pause: pause,
      selectedDay: selectedDay,
      selectedDaySession: selectedDaySession,
    });
    res.status(201).json(TimeTable); //Created
  } catch (err) {
    res.status(400).json({ message: err });
  }
};

const getAllTimeTablesSettings = (req, res) => {
  TimeTableSettings.find()
    .then((data) => {
      res.status(200).json(data);
    })
    .catch((error) => {
      res.status(500).json({ message: error });
    });
};

module.exports = { addTimeTableSettings, getAllTimeTablesSettings };
