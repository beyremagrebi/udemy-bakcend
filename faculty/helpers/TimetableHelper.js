const Session = require("../models/timetable/Session")

exports.checkSessionAvailability = async (res, session) => {
  const sessions = await Session.find(
    { _id: { $ne: session?._id } },
  ).populate("room instructor")

  const roomIsBusy = sessions?.some(
    s => s?.room?._id.toString() === session?.room?._id.toString() &&
      s?.day === session?.day &&
      s?.startTime === session?.startTime &&
      s?.endTime === session?.endTime,
  )

  if (roomIsBusy) {
    res.status(400).json(
      { message: "The chosen room is not available at this time" },
    )
    return false
  }

  const instructorIsBusy = sessions?.some(
    s => s?.instructor?._id.toString() === session?.instructor?._id.toString() &&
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

exports.calculateDayTimeSlots = (workingDay, timetableConfig) => {
  const timePlanning = {
    morning: timetableConfig.morning,
    afternoon: timetableConfig.afternoon,
  }
  const sessionDurationInMin = timetableConfig.sessionDurationInMin
  const pauseList = timetableConfig.pauseList

  let times = []

  if (!workingDay.morning && !workingDay?.afternoon) {
    return times // If both morning and afternoon are undefined/null, return times
  }

  const workingStartTime = workingDay.morning ? timePlanning.morning?.startTime : timePlanning.afternoon?.startTime
  const workingEndTime = workingDay.afternoon ? timePlanning.afternoon?.endTime : timePlanning.morning?.endTime

  // Ensure valid times are parsed
  let startTime = parseTime(workingStartTime)
  const endTime = parseTime(workingEndTime)

  while (startTime + sessionDurationInMin <= endTime) {
    let sessionEndTime = startTime + sessionDurationInMin

    // Check if the session overlaps with any pause
    if (isDuringPause(pauseList, startTime, sessionEndTime)) {
      // Find the next possible start time after the pause
      for (const pause of pauseList) {
        const pauseStart = parseTime(pause.start)
        const pauseEnd = parseTime(pause.end)
        if (startTime < pauseEnd && sessionEndTime > pauseStart) {
          startTime = pauseEnd
          sessionEndTime = startTime + sessionDurationInMin
          break
        }
      }
    } else {
      times.push({
        start: formatTime(startTime),
        end: formatTime(sessionEndTime),
      })
      startTime = sessionEndTime
    }
  }

  return times
}

function formatTime(inputMinutes) {
  const hours = Math.floor(inputMinutes / 60)
  const minutes = inputMinutes % 60
  return `${hours}:${minutes < 10 ? "0" : ""}${minutes}`
}

function isDuringPause(pauseList, startTime, endTime) {
  return pauseList.some(pause => {
    const pauseStart = parseTime(pause.start)
    const pauseEnd = parseTime(pause.end)
    return (startTime < pauseEnd && endTime > pauseStart)
  })
}

function parseTime(timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number)
  return hours * 60 + minutes
}