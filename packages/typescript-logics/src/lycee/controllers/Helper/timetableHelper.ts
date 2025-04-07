// Automatic timetable generation algorithm class
class TimetableGenerator {
  timetables
  rooms
  timetableConfig
  workingDays
  timePlanning
  savedMainPlaning

  consoleDebug = true
  generatedSessions = []
  remainingSessions = {}
  remainingSessionsCount = 0
  totalSessionsToAssign = 0
  errors = {
    instructorNotAvailableDay: 0,
    instructorNotAvailableTime: 0,
    noRoomsAvailable: 0,
    sessionAlreadyAssigned: 0,
    instructorAlreadyAssigned: 0,
    sessionIsSuccessive: 0,
  }

  constructor(timetables, rooms, timetableConfig, savedMainPlaning) {
    this.timetables = timetables
    this.rooms = rooms
    this.timetableConfig = timetableConfig
    this.workingDays = timetableConfig.workingDays
    this.timePlanning = {
      morning: timetableConfig.morning,
      afternoon: timetableConfig.afternoon,
    }
    this.savedMainPlaning = savedMainPlaning
  }

  generateSessions() {
    for (let timetable of this.timetables) {
      this.remainingSessions[timetable._id] = []
      for (let sousPeriode of timetable.class.sousPeriodes) {
        for (let teaching of sousPeriode.teachings) {
          let totalSessions = teaching.subjectType?.numberOfSessions
          this.totalSessionsToAssign += totalSessions
          this.remainingSessions[timetable._id].push({
            remainingNumberOfSessions: totalSessions,
            isPerFortnight: totalSessions % 1 !== 0,
            instructor: teaching?.instructor,
            subjectType: teaching.subjectType,
            subject: teaching.subjectType?.subject,
            workingDays: teaching?.instructor?.planning?.workingDays || null,
            didAssignSubjectPerDay: false,
            hasSuccessiveSessions: teaching?.subjectType?.hasSuccessiveSessions,
          })
        }
      }
    }

    for (let remainingSession in this.remainingSessions) {
      this.remainingSessions[remainingSession].sort(() => Math.random() - 0.5)
      this.remainingSessions[remainingSession].sort((a, b) => {
        if (a.workingDays && b.workingDays) {
          if (a.workingDays.start && !b.workingDays.start) return -1
          if (!a.workingDays.start && b.workingDays.start) return 1
        }
        return 0
      })
    }

    for (let workingDay of this.workingDays) {
      const dayTimeSlotList = TimetableHelper.calculateDayTimeSlots(workingDay, this.timetableConfig)
      if (this.consoleDebug) console.log("- Day " + workingDay?.day + " -- Available time slots : " + dayTimeSlotList.length)

      for (let remainingSession in this.remainingSessions) {
        for (let session of this.remainingSessions[remainingSession]) {
          session.didAssignSubjectPerDay = false
        }
      }

      for (let dayTimeSlot of dayTimeSlotList) {
        this.generateSession(workingDay?.day, dayTimeSlot, dayTimeSlotList)
      }
    }

    for (let timetable of this.timetables) {
      if (this.remainingSessions[timetable._id].length > 0) {
        for (let session of this.remainingSessions[timetable._id]) {
          this.remainingSessionsCount += session.remainingNumberOfSessions
        }
      }
    }

    return {
      success: this.remainingSessionsCount === 0,
      message: "There are unassigned sessions",
      unassignedSessions: this.remainingSessionsCount,
      totalSessionsToAssign: this.totalSessionsToAssign,
      errors: this.errors,
      data: this.generatedSessions,
    }
  }

  generateSession(day, dayTimeSlot, dayTimeSlotList) {
    if (this.consoleDebug) console.log("--- Time slot " + dayTimeSlot.start)

    let remainingRooms = this.rooms
    let assignedInstructors = []

    for (let timetable of this.timetables) {
      if (this.consoleDebug) console.log("-------------------- Timetable " + timetable.class.name)

      for (let sessionToAssign of this.remainingSessions[timetable._id]) {
        const result = this.checkSessionCanBeAssigned(
          day, dayTimeSlot.start, dayTimeSlot.end,
          sessionToAssign, remainingRooms, dayTimeSlotList, assignedInstructors,
        )

        this.errors.instructorNotAvailableDay += result.errors?.instructorNotAvailableDay
        this.errors.instructorNotAvailableTime += result.errors?.instructorNotAvailableTime
        this.errors.noRoomsAvailable += result.errors.noRoomsAvailable
        this.errors.sessionAlreadyAssigned += result.errors.sessionAlreadyAssigned
        this.errors.instructorAlreadyAssigned += result.errors?.instructorAlreadyAssigned
        this.errors.sessionIsSuccessive += result.errors.sessionIsSuccessive

        if (result.errorCount === 0) {
          let selectedRoom = this.getRandomRoom(remainingRooms, sessionToAssign.subjectType)

          let session = {
            day: day,
            class: timetable.class,
            room: selectedRoom._id,
            subject: sessionToAssign?.subject._id,
            subjectType: sessionToAssign.subjectType._id,
            instructor: sessionToAssign?.instructor,
            startTime: dayTimeSlot.start,
            endTime: dayTimeSlot.end,
            timetable: timetable._id,
            mainPlaning: this.savedMainPlaning._id,
            isPerFortnight: sessionToAssign.isPerFortnight,
            week: sessionToAssign.isPerFortnight ? "A" : null,
            color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
          }

          if (this.consoleDebug) this.logSession(session, true)

          this.generatedSessions.push(session)
          sessionToAssign.remainingNumberOfSessions -= sessionToAssign.isPerFortnight ? 0.5 : 1
          sessionToAssign.didAssignSubjectPerDay = true
          assignedInstructors.push(sessionToAssign?.instructor)
          remainingRooms = remainingRooms.filter(r => r !== selectedRoom)

          if (sessionToAssign?.hasSuccessiveSessions) {
            sessionToAssign.didAssignSubjectPerDay = false
            const successiveSession = this.remainingSessions[timetable._id].find(
              s => s?.hasSuccessiveSessions && s !== sessionToAssign
            )

            if (successiveSession && successiveSession.remainingNumberOfSessions > 0) {
              let successiveSessionToAssign = {
                day, class: timetable.class, room: selectedRoom,
                subject: successiveSession?.subject,
                subjectType: successiveSession?.subjectType,
                instructor: successiveSession?.instructor,
                startTime: dayTimeSlot.start,
                endTime: dayTimeSlot.end,
                timetable: timetable._id,
                isPerFortnight: sessionToAssign.isPerFortnight,
                mainPlaning: this.savedMainPlaning._id,
                week: null,
                color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
              }

              this.generatedSessions.push(successiveSessionToAssign)
              successiveSession.remainingNumberOfSessions--
              if (this.consoleDebug) this.logSession(successiveSessionToAssign)
              this.remainingSessions[timetable._id] = this.remainingSessions[timetable._id].filter(s => s !== successiveSession)
            }
          }

          if (sessionToAssign.isPerFortnight) {
            const perFortnightSession = this.remainingSessions[timetable._id].find(
              s => s.isPerFortnight && s !== sessionToAssign
            )
            if (perFortnightSession && perFortnightSession.remainingNumberOfSessions > 0) {
              let perFortnightSessionToAssign = {
                day, class: timetable.class, room: selectedRoom,
                subject: perFortnightSession?.subject,
                subjectType: perFortnightSession.subjectType,
                instructor: perFortnightSession?.instructor,
                startTime: dayTimeSlot.start,
                endTime: dayTimeSlot.end,
                timetable: timetable._id,
                mainPlaning: this.savedMainPlaning._id,
                isPerFortnight: sessionToAssign.isPerFortnight,
                week: "B",
                color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
              }

              this.generatedSessions.push(perFortnightSessionToAssign)
              perFortnightSession.remainingNumberOfSessions -= 0.5
              if (this.consoleDebug) this.logSession(perFortnightSessionToAssign)
              this.remainingSessions[timetable._id] = this.remainingSessions[timetable._id].filter(
                s => s !== perFortnightSession,
              )
            }
          }

          if (sessionToAssign.remainingNumberOfSessions <= 0) {
            this.remainingSessions[timetable._id] = this.remainingSessions[timetable._id].filter(
              s => s !== sessionToAssign,
            )
          }

          break
        }
      }
    }
  }

  checkSessionCanBeAssigned(day, startTime, endTime, sessionToAssign, remainingRooms, sessionTimesList, assignedInstructors) {
    let errors = {
      instructorNotAvailableDay: 0,
      instructorNotAvailableTime: 0,
      noRoomsAvailable: 0,
      sessionAlreadyAssigned: 0,
      instructorAlreadyAssigned: 0,
      sessionIsSuccessive: 0,
    }
    let errorCount = 0

    if (remainingRooms.length === 0) {
      errors.noRoomsAvailable++
      errorCount++
    }

    if (sessionToAssign.workingDays) {
      let availableDay = sessionToAssign.workingDays.find(wd => wd.day === day)
      if (!availableDay) {
        errors.instructorNotAvailableDay++
        errorCount++
      } else {
        let isTimeAvailable = availableDay.slots.some(slot =>
          startTime >= slot.start && endTime <= slot.end
        )
        if (!isTimeAvailable) {
          errors.instructorNotAvailableTime++
          errorCount++
        }
      }
    }

    if (assignedInstructors.includes(sessionToAssign.instructor)) {
      errors.instructorAlreadyAssigned++
      errorCount++
    }

    if (sessionToAssign.hasSuccessiveSessions) {
      let isLastSlot = sessionTimesList.indexOf(startTime) === sessionTimesList.length - 1
      if (isLastSlot) {
        errors.sessionIsSuccessive++
        errorCount++
      }
    }

    return { errorCount, errors }
  }

  getRandomRoom(rooms, subjectType) {
    // You can add filtering logic here (e.g. based on room type)
    return rooms[Math.floor(Math.random() * rooms.length)]
  }

  logSession(session, success = false) {
    if (!this.consoleDebug) return
    console.log(`${success ? "✔️" : "❌"} Assigned ${session.subject} to ${session.class.name} - ${session.day} ${session.startTime} - ${session.endTime}`)
  }
}

module.exports = TimetableGenerator

  