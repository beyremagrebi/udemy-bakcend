const DayEnum = require("../models/timetable/DayEnum")
const Session = require("../models/timetable/Session")

let showDebugMessages = true

// Automatic timetable generation algorithm
exports.generateSessions = (timetables, rooms) => {
  let instructorNotAvailableDayErrors = 0
  let instructorNotAvailableTimeErrors = 0
  let noRoomsAvailableErrors = 0
  let sessionAlreadyAssignedErrors = 0
  let instructorAlreadyAssignedErrors = 0
  let sessionIsSuccessiveErrors = 0

  let generatedSessions = []
  let remainingSessions = {}
  let totalSessionsToAssign = 0

  for (let timetable of timetables) {
    remainingSessions[timetable._id] = []

    for (let teaching of timetable.class.teachings) {

      // Get the total number of sessions for the subject
      let totalSessions = teaching.subjectType.numberOfSessions

      totalSessionsToAssign += totalSessions

      remainingSessions[timetable._id].push({
        remainingNumberOfSessions: totalSessions,
        isPerFortnight: totalSessions % 1 !== 0,
        instructor: teaching.instructor,
        subjectType: teaching.subjectType,
        subject: teaching.subjectType.subject,
        availableTime: teaching.instructor.planning != null ?
          teaching.instructor.planning.workingTime :
          null,
        didAssignSubjectPerDay: false,
        hasSuccessiveSessions: teaching.subjectType.hasSuccessiveSessions,
      })
    }
  }

  // Sort the remaining sessions
  for (let remainingSession in remainingSessions) {
    // Shuffle the remaining sessions
    remainingSessions[remainingSession].sort(() => Math.random() - 0.5)

    // Put the sessions with start workingTime defined first
    remainingSessions[remainingSession].sort((a, b) => {
      if (a.availableTime && b.availableTime) {
        if (a.availableTime.start && !b.availableTime.start) {
          return -1
        }
        if (!a.availableTime.start && b.availableTime.start) {
          return 1
        }
      }
      return 0
    })
  }

  // Day loop (Generally 5 days per week)
  for (let day in ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]) {
    if (showDebugMessages) console.log("- Day " + DayEnum[day])

    const sessionDurationInMin = 90 // TODO Replace with the session duration
    const hourlyLoad = { start: "8:30", end: "17:00" } // TODO Replace with the working hours
    const pauseList = [
      { start: "10:00", end: "10:05" }, // TODO Add the pauses
      { start: "11:35", end: "12:15" }, // TODO Add the pauses
      { start: "13:45", end: "13:50" }, // TODO Add the pauses
      { start: "15:20", end: "15:25" }, // TODO Add the pauses
    ]

    let sessionTimesList = this.calculateSessionTimes(
      sessionDurationInMin,
      hourlyLoad,
      pauseList,
    )

    // Reset didAssignSubjectPerDay for all remainingSessions
    for (let remainingSession in remainingSessions) {
      for (let session of remainingSessions[remainingSession]) {
        session.didAssignSubjectPerDay = false
      }
    }

    // Session slots loop (Generally 4 slots per day)
    for (let sessionTimes of sessionTimesList) {
      if (showDebugMessages) console.log("--- Time slot " + sessionTimes.start)

      // Reset the remaining rooms since we are starting a new time slot
      let remainingRooms = rooms

      // Reset the assigned instructors since we are starting a new time slot
      let assignedInstructors = []

      // Timetable loop (1 timetable per class)
      for (let timetable of timetables) {
        if (showDebugMessages) console.log("-------------------- Timetable " + timetable.class.name)

        // Assign 1 session for the current time slot (or 2 if the session is per fortnight)
        for (let sessionToAssign of remainingSessions[timetable._id]) {

          // Check if the session can be assigned to this time slot
          const result = checkSessionCanBeAssigned(
            day, sessionTimes.start, sessionTimes.end,
            sessionToAssign, remainingRooms, sessionTimesList, assignedInstructors,
          )

          // Add the errors to the total errors count
          instructorNotAvailableDayErrors += result.instructorNotAvailableDayErrors
          instructorNotAvailableTimeErrors += result.instructorNotAvailableTimeErrors
          noRoomsAvailableErrors += result.noRoomsAvailableErrors
          sessionAlreadyAssignedErrors += result.sessionAlreadyAssignedErrors
          instructorAlreadyAssignedErrors += result.instructorAlreadyAssignedErrors
          sessionIsSuccessiveErrors += result.sessionIsSuccessiveErrors

          if (result.errors.length === 0) {

            // Get a random room to assign to the session
            let selectedRoom = this.getRandomRoom(remainingRooms)

            let session = {
              day: DayEnum[day],
              class: timetable.class,
              room: selectedRoom,
              subject: sessionToAssign.subject,
              subjectType: sessionToAssign.subjectType,
              instructor: sessionToAssign.instructor,
              startTime: sessionTimes.start,
              endTime: sessionTimes.end,
              timetable: timetable._id,
              isPerFortnight: sessionToAssign.isPerFortnight,
              week: sessionToAssign.isPerFortnight ? "A" : null,
            }

            if (showDebugMessages) logSession(session, true)

            generatedSessions.push(session)

            /* --- Start updating the remaining sessions parameters --- */
            if (sessionToAssign.isPerFortnight) {
              sessionToAssign.remainingNumberOfSessions -= 0.5
            } else {
              sessionToAssign.remainingNumberOfSessions--
            }

            sessionToAssign.didAssignSubjectPerDay = true
            assignedInstructors.push(sessionToAssign.instructor)
            remainingRooms = remainingRooms.filter(r => r !== selectedRoom)
            /* --- Finished updating the remaining sessions parameters --- */

            // If the session has
            if (sessionToAssign.hasSuccessiveSessions) {
              sessionToAssign.didAssignSubjectPerDay = false

              const successiveSession = remainingSessions[timetable._id].filter(
                s => s.hasSuccessiveSessions && s !== sessionToAssign,
              )[0]

              if (successiveSession && successiveSession.remainingNumberOfSessions > 0) {
                let successiveSessionToAssign = {
                  day: DayEnum[day],
                  class: timetable.class,
                  room: selectedRoom,
                  subject: successiveSession.subject,
                  subjectType: successiveSession.subjectType,
                  instructor: successiveSession.instructor,
                  startTime: sessionTimes.start,
                  endTime: sessionTimes.end,
                  timetable: timetable._id,
                  isPerFortnight: sessionToAssign.isPerFortnight,
                  week: null,
                }

                generatedSessions.push(successiveSessionToAssign)

                // Update remaining sessions
                successiveSession.remainingNumberOfSessions--

                if (showDebugMessages) logSession(successiveSessionToAssign)

                remainingSessions[timetable._id] = remainingSessions[timetable._id].filter(
                  s => s !== successiveSession,
                )
              }
            }

            // If the session is per fortnight, assign another session
            // at the same time slot
            if (sessionToAssign.isPerFortnight) {

              // Lookup for another per fortnight session
              const perFortnightSession = remainingSessions[timetable._id].filter(
                s => s.isPerFortnight && s !== sessionToAssign,
              )[0]

              if (perFortnightSession && perFortnightSession.remainingNumberOfSessions > 0) {
                let perFortnightSessionToAssign = {
                  day: DayEnum[day],
                  class: timetable.class,
                  room: selectedRoom,
                  subject: perFortnightSession.subject,
                  subjectType: perFortnightSession.subjectType,
                  instructor: perFortnightSession.instructor,
                  startTime: sessionTimes.start,
                  endTime: sessionTimes.end,
                  timetable: timetable._id,
                  isPerFortnight: sessionToAssign.isPerFortnight,
                  week: "B",
                }

                generatedSessions.push(perFortnightSessionToAssign)

                // Update remaining sessions
                perFortnightSession.remainingNumberOfSessions -= 0.5

                if (showDebugMessages) logSession(perFortnightSessionToAssign)


                remainingSessions[timetable._id] = remainingSessions[timetable._id].filter(
                  s => s !== perFortnightSession,
                )
              }
            }

            // Remove the session from the remaining sessions list
            if (sessionToAssign.remainingNumberOfSessions <= 0) {
              remainingSessions[timetable._id] = remainingSessions[timetable._id].filter(
                s => s !== sessionToAssign,
              )
            }

            break
          }
        }
      }
    }
  }

  let remainingSessionsCount = 0

  // Check if there are any remaining sessions
  for (let timetable of timetables) {
    if (remainingSessions[timetable._id].length > 0) {
      for (let session of remainingSessions[timetable._id]) {
        remainingSessionsCount += session.remainingNumberOfSessions
      }
    }
  }

  return {
    success: remainingSessionsCount === 0,
    message: "There are unassigned sessions",
    unassignedSessions: remainingSessionsCount,
    totalSessionsToAssign: totalSessionsToAssign,
    instructorNotAvailableDayErrors,
    instructorNotAvailableTimeErrors,
    noRoomsAvailableErrors,
    sessionAlreadyAssignedErrors,
    instructorAlreadyAssignedErrors,
    sessionIsSuccessiveErrors,
    data: generatedSessions,
  }
}

function checkSessionCanBeAssigned(
  day, startTime, endTime,
  sessionToAssign, remainingRooms, sessionTimesList, assignedInstructors,
) {
  let errors = []
  let isInstructorNotAvailableDay = false
  let isInstructorNotAvailableTime = false
  let isNoRoomsAvailable = false
  let isSessionAlreadyAssigned = false
  let isInstructorAlreadyAssigned = false
  let isSessionSuccessiveAndInEnd = false

  // ################### START THE CHECKS ##################### //

  // Check if there are remaining rooms
  if (remainingRooms.length === 0) {
    isNoRoomsAvailable = true
  }

  // Check if the instructor is available
  if (sessionToAssign.availableTime) {
    let dayIsAvailable = false
    let timeIsAvailable = false

    for (let workingTime of sessionToAssign.availableTime) {
      if (workingTime.day === DayEnum[day] && !workingTime.isOff) {
        dayIsAvailable = true

        if (workingTime.start && workingTime.end) {
          if (startTime >= workingTime.start && endTime <= workingTime.end) {
            timeIsAvailable = true
            break
          }
        } else {
          timeIsAvailable = true
          break
        }
      }
    }

    if (!dayIsAvailable) {
      isInstructorNotAvailableDay = true
    } else if (!timeIsAvailable) {
      isInstructorNotAvailableTime = true
    }
  }

  // Check if the session has not been assigned to the current day
  if (sessionToAssign.didAssignSubjectPerDay) {
    isSessionAlreadyAssigned = true
  }

  // Check if the instructor is not already assigned to a session at the same time
  if (assignedInstructors.indexOf(sessionToAssign.instructor) !== -1) {
    isInstructorAlreadyAssigned = true
  }

  // Successive sessions should not be assigned if it's the last session of the day
  if (sessionToAssign.hasSuccessiveSessions && sessionToAssign.remainingNumberOfSessions > 1) {
    const lastSessionTime = sessionTimesList[sessionTimesList.length - 1].end
    isSessionSuccessiveAndInEnd = endTime === lastSessionTime
  }

  // ################### FINISHED THE CHECKS ##################### //

  if (isNoRoomsAvailable) {
    errors.push("No more rooms available")
  }

  if (isInstructorNotAvailableDay) {
    errors.push(
      "Instructor " +
      sessionToAssign.instructor.lastName +
      " not available on " + DayEnum[day],
    )
  }

  if (isInstructorNotAvailableTime) {
    errors.push(
      "Instructor " +
      sessionToAssign.instructor.lastName +
      " not available at " + startTime,
    )
  }

  if (isSessionAlreadyAssigned) {
    errors.push(
      "Session already assigned in the current day - Subject: " +
      sessionToAssign.subject.name,
    )
  }

  if (isInstructorAlreadyAssigned) {
    errors.push("Instructor already assigned to a session at the same time")
  }

  if (isSessionSuccessiveAndInEnd) {
    errors.push("Successive session cannot be assigned at the end of the day")
  }

  if (errors.length > 0) {
    if (showDebugMessages) logSession(sessionToAssign, false)
    console.log("################################################", errors)
  }


  return {
    errors: errors,
    instructorNotAvailableDayErrors: isInstructorNotAvailableDay ? 1 : 0,
    instructorNotAvailableTimeErrors: isInstructorNotAvailableTime ? 1 : 0,
    noRoomsAvailableErrors: isNoRoomsAvailable ? 1 : 0,
    sessionAlreadyAssignedErrors: isSessionAlreadyAssigned ? 1 : 0,
    instructorAlreadyAssignedErrors: isInstructorAlreadyAssigned ? 1 : 0,
    sessionIsSuccessiveErrors: isSessionSuccessiveAndInEnd ? 1 : 0,
  }
}

exports.calculateSessionTimes = (sessionDurationInMin, hourlyLoad, pauseList) => {
  let times = []

  const parseTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(":").map(Number)
    return hours * 60 + minutes
  }

  const formatTime = (inputMinutes) => {
    const hours = Math.floor(inputMinutes / 60)
    const minutes = inputMinutes % 60
    return `${hours}:${minutes < 10 ? "0" : ""}${minutes}`
  }

  const isDuringPause = (startTime, endTime) => {
    return pauseList.some(pause => {
      const pauseStart = parseTime(pause.start)
      const pauseEnd = parseTime(pause.end)
      return (startTime < pauseEnd && endTime > pauseStart)
    })
  }

  let startTime = parseTime(hourlyLoad.start)
  const endTime = parseTime(hourlyLoad.end)

  while (startTime + sessionDurationInMin <= endTime) {
    let sessionEndTime = startTime + sessionDurationInMin

    // Check if the session overlaps with any pause
    if (isDuringPause(startTime, sessionEndTime)) {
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

exports.getRandomRoom = (remainingRooms) => {
  if (remainingRooms.length === 0) return null

  return remainingRooms[Math.floor(Math.random() * remainingRooms.length)]
}

const logSession = (session, didAffect) => {
  console.log(
    didAffect ?
      session.isPerFortnight ?
        "*******************************[PF]** Affected :" :
        "************************************* Affected :" :
      session.isPerFortnight ?
        "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx[PF]xx Not affected :" :
        "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx Not affected :",
    "|day|" + session.day + "| -",
    "|subj|" + session.subject.name + "| -",
    "|type|" + session.subjectType.type + "| -",
    "|instr|" + session.instructor.lastName + "| -",
    "|room|" + session.room?.name + "|",
  )
}

// Manual timetable utility functions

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
