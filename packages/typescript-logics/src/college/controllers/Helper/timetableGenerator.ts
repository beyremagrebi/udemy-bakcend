


  import { ITimetableCollege, MinimalSession, WorkingDay } from "../../types/timetable.interface";
  import { TimeSlot, TimetableConfigGlolbal } from "../../../types/timetableConfig";
import { calculateDayTimeSlots, parseTime } from "./timetableHelper";
import { DayEnum } from "../../types/timetable.config.interface";
import { ISalleLycee } from "square/lycee/models/PlanDetude/parametre/Salle";
import { IMainPlanningCollege } from "../../types/mainplanning.interface";
import { ISubjectType } from "../../../lycee/types/subjectType.interface";
import { ISalleCollege } from "square/College/models/PlanDetude/parametre/Salle";
  
  // Automatic timetable generation algorithm class
 
  export default class timetableGenerator {
    timetables: ITimetableCollege[];
    rooms: ISalleCollege[];
    timetableConfig: TimetableConfigGlolbal;
    workingDays: WorkingDay[]; // Updated to WorkingDay[] instead of TimetableConfigGlolbal[]
    timePlanning: { morning: TimeSlot; afternoon?: TimeSlot }; // Change string to TimeSlot
    savedMainPlaning: IMainPlanningCollege;
  
    consoleDebug = true;
    generatedSession: any[] = [];
    generatedSessions: any[] = [];
    remainingSessions: { [key: string]: any[] } = {};
    remainingSessionsCount = 0;
    totalSessionsToAssign = 0;
    errors = {
      instructorNotAvailableDay: 0,
      instructorNotAvailableTime: 0,
      noRoomsAvailable: 0,
      sessionAlreadyAssigned: 0,
      instructorAlreadyAssigned: 0,
      sessionIsSuccessive: 0,
    };
  
    constructor(
      timetables: ITimetableCollege[],
      rooms: ISalleCollege[],
      timetableConfig: TimetableConfigGlolbal,
      savedMainPlaning: IMainPlanningCollege
    ) {
      this.timetables = timetables;
      this.rooms = rooms;
      this.timetableConfig = timetableConfig;
      this.workingDays = timetableConfig.workingDays; // This is now valid, WorkingDay[] is expected
      this.timePlanning = {
        morning: timetableConfig.morning, // TimeSlot, not string
        afternoon: timetableConfig.afternoon, // TimeSlot, not string
      };
      this.savedMainPlaning = savedMainPlaning;
    }
     
  
  
    generateSessions() {
      for (let timetable of this.timetables) {
        this.remainingSessions[timetable._id as any] = []
      
        // Check if sousPeriodes and teachings are defined before iterating
          for (let teaching of timetable.class.teachings) {
           
         
               
                          // console.log("teaching------------------",teaching)
                          // console.log("subjecttype-------------",teaching.subjectType)
                          // console.log("subject------------------",teaching.subjectType.subject)
  
                // Get the total number of sessions for the subject
                let totalSessions = teaching.subjectType?.numberOfSessions
      
                this.totalSessionsToAssign += totalSessions
      
                this.remainingSessions[timetable._id as any ].push({
                  remainingNumberOfSessions: totalSessions,
                  isPerFortnight: totalSessions % 1 !== 0,
                  instructor: teaching?.instructor,
                  subjectType: teaching.subjectType,
                  subject: teaching.subjectType?.subject,
                  workingDays: teaching?.instructor?.planning != null ?
                    teaching?.instructor?.planning.workingDays :
                    null,
                  didAssignSubjectPerDay: false,
                  hasSuccessiveSessions: teaching?.subjectType?.hasSuccessiveSessions,
                })
          
            
          }
        } 
      // Iterate over each timetable
      for (let remainingSession in this.remainingSessions) {
            // Shuffle the remaining sessions
            this.remainingSessions[remainingSession].sort(() => Math.random() - 0.5)
      
            // Put the sessions with start workingDays defined first
            this.remainingSessions[remainingSession].sort((a, b) => {
              if (a.workingDays && b.workingDays) {
                if (a.workingDays.start && !b.workingDays.start) {
                  return -1
                }
                if (!a.workingDays.start && b.workingDays.start) {
                  return 1
                }
              }
              return 0
            })
          }
      
          // Day loop (Generally 5 days per week)
          for (let workingDay of this.workingDays) {
            const dayTimeSlotList = calculateDayTimeSlots(workingDay as any, this.timetableConfig)
      
            // if (this.consoleDebug) console.log("- Day " + workingDay?.day + " -- Available time slots : " + dayTimeSlotList.length)
      
            // Reset didAssignSubjectPerDay for all remainingSessions
            for (let remainingSession in this.remainingSessions) {
              for (let session of this.remainingSessions[remainingSession]) {
                session.didAssignSubjectPerDay = false
              }
            }
      
            // Session slots loop (Generally 4 slots per day)
            for (let dayTimeSlot of dayTimeSlotList) {
              this.generateSession(workingDay?.day, dayTimeSlot, dayTimeSlotList)
            }
          }
      
          // Check if there are any remaining sessions
          for (let timetable of this.timetables) {
            if (this.remainingSessions[timetable._id as any ].length > 0) {
              for (let session of this.remainingSessions[timetable._id as any ]) {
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
      
  
  generateSession(day: DayEnum, dayTimeSlot: any, dayTimeSlotList: any) {
      // if (this.consoleDebug) console.log("--- Time slot " + dayTimeSlot.start)
  
      // Reset the remaining rooms since we are starting a new time slot
      let remainingRooms = this.rooms
  
      // Reset the assigned instructors since we are starting a new time slot
      let assignedInstructors: string[] = []
   
      // Timetable loop (1 timetable per class)
      for (let timetable of this.timetables) {
        // if (this.consoleDebug) console.log("-------------------- Timetable " + timetable.class.name)
    
        // Assign 1 session for the current time slot (or 2 if the session is per fortnight)
        for (let sessionToAssign of this.remainingSessions[timetable._id as any]) {
                  // console.log("sessionToAssignsessionToAssignsessionToAssignsessionToAssignsessionToAssignsessionToAssignsessionToAssignsessionToAssign",sessionToAssign)
          // Check if the session can be assigned to this time slot
          const result = this.checkSessionCanBeAssigned(
            day, dayTimeSlot.start, dayTimeSlot.end,
            sessionToAssign, remainingRooms, dayTimeSlotList, assignedInstructors,
          )
          
  
          // Add the errors to the total errors count
          this.errors.instructorNotAvailableDay += result.errors?.instructorNotAvailableDay
          this.errors.instructorNotAvailableTime += result.errors?.instructorNotAvailableTime
          this.errors.noRoomsAvailable += result.errors.noRoomsAvailable
          this.errors.sessionAlreadyAssigned += result.errors.sessionAlreadyAssigned
          this.errors.instructorAlreadyAssigned += result.errors?.instructorAlreadyAssigned
          this.errors.sessionIsSuccessive += result.errors.sessionIsSuccessive
  
          if (result.errorCount === 0) {
  
            // Get a random room to assign to the session
            let selectedRoom = this.getRandomRoom(remainingRooms,sessionToAssign.subjectType)
  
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
              mainPlaning : this.savedMainPlaning._id ,
              isPerFortnight: sessionToAssign.isPerFortnight,
              week: sessionToAssign.isPerFortnight ? "A" : null,
              color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
            }
  
            if (this.consoleDebug) this.logSession(session as MinimalSession, true)
              console.log("session",session)
  this.generatedSessions.push(session)

  /* --- Start updating the remaining sessions parameters --- */
  if (sessionToAssign.isPerFortnight) {
    sessionToAssign.remainingNumberOfSessions -= 0.5
  } else {
    sessionToAssign.remainingNumberOfSessions--
  }

  sessionToAssign.didAssignSubjectPerDay = true
  // ***** THIS IS THE LINE TO FIX *****
  const instructorId = sessionToAssign?.instructor?._id?.toString() || sessionToAssign?.instructor?.toString();
            if (instructorId) { // Only add if instructorId is valid/exists
                assignedInstructors.push(instructorId);
            }  remainingRooms = remainingRooms.filter(r => r !== selectedRoom)
  
            /* --- Finished updating the remaining sessions parameters --- */
  
            // If the session has
            if (sessionToAssign?.hasSuccessiveSessions) {
              sessionToAssign.didAssignSubjectPerDay = false
  
              const successiveSession = this.remainingSessions[timetable._id as any].filter(
                s => s?.hasSuccessiveSessions && s !== sessionToAssign,
              )[0]
  
              if (successiveSession && successiveSession.remainingNumberOfSessions > 0) {
                let successiveSessionToAssign = {
                  day: day,
                  class: timetable.class,
                  room: selectedRoom,
                  subject: successiveSession?.subject,
                  subjectType: successiveSession?.subjectType,
                  instructor: successiveSession?.instructor,
                  startTime: dayTimeSlot.start,
                  endTime: dayTimeSlot.end,
                  timetable: timetable._id,
                  isPerFortnight: sessionToAssign.isPerFortnight,
                  mainPlaning : this.savedMainPlaning._id ,
                  week: null,
                  color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
                }
  
                this.generatedSessions.push(successiveSessionToAssign)
  
                // Update remaining sessions
                successiveSession.remainingNumberOfSessions--
  
                if (this.consoleDebug) this.logSession(successiveSessionToAssign as any,true)
  
                this.remainingSessions[timetable._id as any] = this.remainingSessions[timetable._id as any].filter(
                  s => s !== successiveSession,
                )
              }
            }
  
            // If the session is per fortnight, assign another session
            // at the same time slot
            if (sessionToAssign.isPerFortnight) {
  
              // Lookup for another per fortnight session
              const perFortnightSession = this.remainingSessions[timetable._id as any].filter(
                s => s.isPerFortnight && s !== sessionToAssign,
              )[0]
              console.log("perFortnightSession",perFortnightSession)
  
              if (perFortnightSession && perFortnightSession.remainingNumberOfSessions > 0) {
                let perFortnightSessionToAssign = {
                  day: day,
                  class: timetable.class,
                  room: selectedRoom,
                  subject: perFortnightSession?.subject,
                  subjectType: perFortnightSession.subjectType,
                  instructor: perFortnightSession?.instructor,
                  startTime: dayTimeSlot.start,
                  endTime: dayTimeSlot.end,
                  timetable: timetable._id,
                  mainPlaning : this.savedMainPlaning._id ,
                  isPerFortnight: sessionToAssign.isPerFortnight,
                  week: "B",
                  color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
                }
                          //  console.log("perFortnightSessionToAssign",perFortnightSessionToAssign)
                this.generatedSessions.push(perFortnightSessionToAssign)
  
                // Update remaining sessions
                perFortnightSession.remainingNumberOfSessions -= 0.5
  
                if (this.consoleDebug) this.logSession(perFortnightSessionToAssign as any , true)
  
                this.remainingSessions[timetable._id as any] = this.remainingSessions[timetable._id as any].filter(
                  s => s !== perFortnightSession,
                )
              }
            }
  
            // Remove the session from the remaining sessions list
            if (sessionToAssign.remainingNumberOfSessions <= 0) {
              this.remainingSessions[timetable._id as any] = this.remainingSessions[timetable._id as any].filter(
                s => s !== sessionToAssign,
              )
            }
  
            break
          }
        }
      }
    }
  
    checkSessionCanBeAssigned(
      day: DayEnum,
      start: string,
      end: string,
      sessionToAssign: any,
      remainingRooms: any,
      dayTimeSlotList: any,
      assignedInstructors: string[]
    ) {
      let errorMessages = []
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
      if (sessionToAssign.workingDays) {
        let dayIsAvailable = false
        let timeIsAvailable = false
    
        for (let workingDay of sessionToAssign.workingDays) {
          if (workingDay?.day === day && (workingDay.morning || workingDay.afternoon)) {
            dayIsAvailable = true
    
            // Determine the start and end times for the working day
            const workingStartTimeStr = workingDay.morning ? this.timePlanning.morning?.startTime : this.timePlanning.afternoon?.startTime
            const workingEndTimeStr = workingDay.afternoon ? this.timePlanning.afternoon?.endTime : this.timePlanning.morning?.endTime
    
            if (workingStartTimeStr && workingEndTimeStr) {
              // Convert the time strings to minutes for comparison
              const workingStartTime = parseTime(workingStartTimeStr)
              const workingEndTime = parseTime(workingEndTimeStr)
              const startTimeInMinutes = parseTime(start)
              const endTimeInMinutes = parseTime(end)
    
              if (startTimeInMinutes >= workingStartTime && endTimeInMinutes <= workingEndTime) {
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
      // Compare by instructor ID to avoid reference issues
      const instructorId = sessionToAssign?.instructor?._id?.toString() || sessionToAssign?.instructor?.toString();
      if (instructorId && assignedInstructors.includes(instructorId)) {
        isInstructorAlreadyAssigned = true;
      }
    
      // Successive sessions should not be assigned if it's the last session of the day
      if (
        sessionToAssign.hasSuccessiveSessions &&
        sessionToAssign.remainingNumberOfSessions > 1 &&
        dayTimeSlotList.length > 0
      ) {
        const lastEnd = dayTimeSlotList[dayTimeSlotList.length - 1].end
        const endMin = parseTime(end)
        const lastEndMin = parseTime(lastEnd)
        if (endMin === lastEndMin) {
          isSessionSuccessiveAndInEnd = true
        }
      }
    
      // ################### FINISHED THE CHECKS ##################### //
    
      if (isNoRoomsAvailable) {
        errorMessages.push("No more rooms available")
      }
    
      if (isInstructorNotAvailableDay) {
        errorMessages.push(
          "Instructor " +
          sessionToAssign?.instructor?.lastName +
          " not available on " + day,
        )
      }
    
      if (isInstructorNotAvailableTime) {
        errorMessages.push(
          "Instructor " +
          sessionToAssign?.instructor?.lastName +
          " not available at " + start,
        )
      }
    
      if (isSessionAlreadyAssigned) {
        errorMessages.push(
          "Session already assigned in the current day - Subject: " +
          sessionToAssign?.subject?.name,
        )
      }
    
      if (isInstructorAlreadyAssigned) {
        errorMessages.push("Instructor already assigned to a session at the same time")
      }
    
      if (isSessionSuccessiveAndInEnd) {
        errorMessages.push("Successive session cannot be assigned at the end of the day")
      }
    
      if (errorMessages.length > 0) {
        if (this.consoleDebug) {
          console.log(
             "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx Check Failed:",
             "|Target Day|" + day + "|",               // Log the day being checked
             "|Target Time|" + start + "-" + end + "|", // Log the time slot being checked
             "|Subj|" + sessionToAssign?.subject?.name + "|",
             "|Type|" + sessionToAssign?.subjectType?.type + "|",
             "|Instr|" + sessionToAssign?.instructor?.lastName + "|",
             "|Reason(s)| " + errorMessages.join('; ') 
          )
     }
     }
      return {
        errorCount: errorMessages.length,
        errors: {
          instructorNotAvailableDay: isInstructorNotAvailableDay ? 1 : 0,
          instructorNotAvailableTime: isInstructorNotAvailableTime ? 1 : 0,
          noRoomsAvailable: isNoRoomsAvailable ? 1 : 0,
          sessionAlreadyAssigned: isSessionAlreadyAssigned ? 1 : 0,
          instructorAlreadyAssigned: isInstructorAlreadyAssigned ? 1 : 0,
          sessionIsSuccessive: isSessionSuccessiveAndInEnd ? 1 : 0,
        },
      }
    }
  
    
  
    getRandomRoom(rooms:ISalleLycee[], subjectType:ISubjectType) {
      // You can add filtering logic here (e.g. based on room type)
      return rooms[Math.floor(Math.random() * rooms.length)]
    }
    
  
 
    
    logSession(session:MinimalSession, didAffect :boolean) {
      console.log("session",session)
      console.log(
        didAffect ?
          session.isPerFortnight ?
            "*******************************[PF]** Affected :" :
            "************************************* Affected :" :
          session.isPerFortnight ?
            "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx[PF]xx Not affected :" :
            "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx Not affected :",
        "|day|" + session?.day + "| -",
        "|subj|" + session?.subject?.name + "| -",
        "|type|" + session?.subjectType?.type + "| -",
        "|instr|" + session?.instructor?.lastName + "| -",
        "|room|" + session.room?.name + "|",
      )
    }
  }
  
  
  
    
  
  
  


