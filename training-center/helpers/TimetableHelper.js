const Session = require("../models/timetable/Session")

exports.checkSessionAvailability = async (res, session) => {
  const sessions = await Session.find(
    { _id: { $ne: session._id } },
  ).populate("instructor")

  const instructorIsBusy = sessions.some(
    s => s?.instructor?._id?.toString() === session?.instructor?._id?.toString() &&
      s?.day === session?.day &&
      s?.startTime === session?.startTime &&
      s?.endTime === session?.endTime,
  )

  if (instructorIsBusy) {
    res.status(400).json(
      { message: "The chosen instructor is not available at this time" },
    )
    return false
  }

  return true
}
