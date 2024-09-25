const Session = require("../models/timetable/Session")

exports.checkSessionAvailability = async (res, session) => {
  const sessions = await Session.find(
    { _id: { $ne: session._id } },
  ).populate("room instructor")

  const roomIsBusy = sessions.some(
    s => s.room._id.toString() === session.room._id.toString() &&
      s.day === session.day &&
      s.startTime === session.startTime &&
      s.endTime === session.endTime,
  )

  if (roomIsBusy) {
    res.status(400).json(
      { message: "The chosen room is not available at this time" },
    )
    return false
  }

  const instructorIsBusy = sessions.some(
    s => s.instructor._id.toString() === session.instructor._id.toString() &&
      s.day === session.day &&
      s.startTime === session.startTime &&
      s.endTime === session.endTime,
  )

  if (instructorIsBusy) {
    res.status(400).json(
      { message: "The chosen instructor is not available at this time" },
    )
    return false
  }

  return true
}
