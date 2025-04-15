


  import { MinimalSession, SubjectTypeLycee, Timetable, WorkingDay } from "../../types/timetable.interface";
  import { TimeSlot, TimetableConfigGlolbal } from "../../../types/timetableConfig";
import { MainPlanning } from "../../types/mainplanning.interface";
import { calculateDayTimeSlots } from "./timetableHelper";
import { Session } from "../../types/session.interface";
import { DayEnum } from "../../types/timetable.config.interface";
import { ISalleLycee } from "square/lycee/models/PlanDetude/parametre/Salle";
  
  // Automatic timetable generation algorithm class
 
  export default class timetableGenerator {
    timetables: Timetable[];
    rooms: ISalleLycee[];
    timetableConfig: TimetableConfigGlolbal;
    workingDays: WorkingDay[]; // Updated to WorkingDay[] instead of TimetableConfigGlolbal[]
    timePlanning: { morning: TimeSlot; afternoon?: TimeSlot }; // Change string to TimeSlot
    savedMainPlaning: MainPlanning;
  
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
      timetables: Timetable[],
      rooms: ISalleLycee[],
      timetableConfig: TimetableConfigGlolbal,
      savedMainPlaning: MainPlanning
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
      // Iterate over each timetable
      for (let timetable of this.timetables) {
          // Ensure `remainingSessions` is properly initialized as an array for each timetable
          if (!this.remainingSessions[timetable._id as any]) {
              this.remainingSessions[timetable._id as any] = [];
          }
  
          // Iterate over each teaching within the timetable's class
          for (let teaching of timetable.class.teachings) {
              // Get the total number of sessions for the subject
              let totalSessions = teaching.subjectType.numberOfSessions;
              this.totalSessionsToAssign += totalSessions;
  
              // Push session details into `remainingSessions` for this timetable
              this.remainingSessions[timetable._id as any].push({
                  remainingNumberOfSessions: totalSessions,
                  isPerFortnight: totalSessions % 1 !== 0,  // Check if sessions are per fortnight
                  instructor: teaching?.instructor,
                  subjectType: teaching.subjectType,
                  subject: teaching.subjectType?.subject,
                  workingDays: teaching?.instructor?.planning?.workingDays || null,
                  didAssignSubjectPerDay: false,
                  hasSuccessiveSessions: teaching?.subjectType?.hasSuccessiveSessions,
              });
          }
      }
  
  
      // Randomly shuffle the sessions in each timetable before assignment
      for (let remainingSession in this.remainingSessions) {
     
          this.remainingSessions[remainingSession].sort(() => Math.random() - 0.5);
      }
  
      // Assign sessions to working days (General 5 days per week)
      for (let workingDay of this.workingDays) {
          const dayTimeSlotList = calculateDayTimeSlots(workingDay as any, this.timetableConfig as any);
          if (this.consoleDebug) console.log("- Day " + workingDay?.day + " -- Available time slots : " + dayTimeSlotList.length);
  
          // Reset `didAssignSubjectPerDay` for all sessions in `remainingSessions`
          for (let remainingSession in this.remainingSessions) {
              for (let session of this.remainingSessions[remainingSession]) {
                  session.didAssignSubjectPerDay = false;
              }
          }
  
          // Assign sessions to available time slots
          for (let dayTimeSlot of dayTimeSlotList) {
            console.log()
            this.generateSession(workingDay?.day, dayTimeSlot, dayTimeSlotList);
          }
      }
  
      // Sum up remaining sessions and calculate the remaining number of sessions
      for (let timetable of this.timetables) {
          if (this.remainingSessions[timetable._id as any].length > 0) {
              for (let session of this.remainingSessions[timetable._id as any]) {
                  this.remainingSessionsCount += session.remainingNumberOfSessions;
              }
          }
      }
      console.log("Looping through remainingSessions for timetable", this.remainingSessions);
          console.log("this.generatedSessionsthis.generatedSessions",this.generatedSessions)
      return {
          success: this.remainingSessionsCount === 0,
          message: "There are unassigned sessions",
          unassignedSessions: this.remainingSessionsCount,
          totalSessionsToAssign: this.totalSessionsToAssign,
          errors: this.errors,
          data: this.generatedSessions,
      };
  }
  
  generateSession(day:DayEnum , dayTimeSlot : any, dayTimeSlotList : any)  {
    if (this.consoleDebug) console.log("--- Time slot " + dayTimeSlot.start)
      
      let remainingRooms = this.rooms
      let assignedInstructors = []
      
      for (let timetable of this.timetables) {
        if (this.consoleDebug) console.log("-------------------- Timetable " + timetable.class.name)
          
        for (let sessionToAssign of this.remainingSessions[timetable._id as  any ]){
          const result = this.checkSessionCanBeAssigned(
            day, dayTimeSlot.start, dayTimeSlot.end,
            sessionToAssign, remainingRooms, dayTimeSlotList, assignedInstructors,
          )
          console.log("******///////////////*******/result",result)
  
          this.errors.instructorNotAvailableDay += result.errors?.instructorNotAvailableDay
          this.errors.instructorNotAvailableTime += result.errors?.instructorNotAvailableTime
          this.errors.noRoomsAvailable += result.errors.noRoomsAvailable
          this.errors.sessionAlreadyAssigned += result.errors.sessionAlreadyAssigned
          this.errors.instructorAlreadyAssigned += result.errors?.instructorAlreadyAssigned
          this.errors.sessionIsSuccessive += result.errors.sessionIsSuccessive
                  console.log("result.errorCount",result.errorCount)
        
            let selectedRoom: ISalleLycee = this.getRandomRoom(remainingRooms, sessionToAssign.subjectType)
            console.log("selectedRoom",selectedRoom)

  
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
              console.log("---------****************--------------------------------------generated session",session)
            // if (this.consoleDebug) this.logSession(session)
  
            this.generatedSessions.push(session)
            sessionToAssign.remainingNumberOfSessions -= sessionToAssign.isPerFortnight ? 0.5 : 1
            sessionToAssign.didAssignSubjectPerDay = true
            assignedInstructors.push(sessionToAssign?.instructor)
            remainingRooms = remainingRooms.filter(r => r !== selectedRoom)
  
            if (sessionToAssign?.hasSuccessiveSessions) {
              sessionToAssign.didAssignSubjectPerDay = false
              const successiveSession = this.remainingSessions[timetable._id as any ].find(
                s => s?.hasSuccessiveSessions && s !== sessionToAssign
              )
  
              if (successiveSession && successiveSession.remainingNumberOfSessions > 0) {
                let successiveSessionToAssign: MinimalSession = {
                  day, class: timetable.class, 
                  room : selectedRoom,

                  subject: successiveSession?.subject,
                  subjectType: successiveSession?.subjectType,
                  instructor: successiveSession?.instructor,
                  startTime: dayTimeSlot.start,
                  endTime: dayTimeSlot.end,
                  timetable: timetable._id,
                  isPerFortnight: sessionToAssign.isPerFortnight,
                  mainPlaning: this.savedMainPlaning._id,
                  week: "",
                  color: ["success", "info", "warning", "danger"][Math.floor(Math.random() * 4)],
                }
                console.log("successiveSessionToAssignsuccessiveSessionToAssignsuccessiveSessionToAssignsuccessiveSessionToAssign",successiveSessionToAssign)
  
                this.generatedSessions.push(successiveSessionToAssign)
                successiveSession.remainingNumberOfSessions--
                if (this.consoleDebug) this.logSession(successiveSessionToAssign , true)
                this.remainingSessions[timetable._id as any ] = this.remainingSessions[timetable._id as any].filter(s => s !== successiveSession)
              }
            }
  
            if (sessionToAssign.isPerFortnight) {
              const perFortnightSession = this.remainingSessions[timetable._id as any ].find(
                s => s.isPerFortnight && s !== sessionToAssign
              )
              if (perFortnightSession && perFortnightSession.remainingNumberOfSessions > 0) {
                let perFortnightSessionToAssign: MinimalSession = {
                  day,
                   class: timetable.class, 
                   room: selectedRoom,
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
                if (this.consoleDebug) this.logSession(perFortnightSessionToAssign,true )
                this.remainingSessions[timetable._id as any] = this.remainingSessions[timetable._id as any].filter(
                  s => s !== perFortnightSession,
                )
              }
            }
  
            if (sessionToAssign.remainingNumberOfSessions <= 0) {
              this.remainingSessions[timetable._id as any]  = this.remainingSessions[timetable._id as any].filter(
                s => s !== sessionToAssign,
              )
            }
  
            break
          
        }
      }
    }
  
     checkSessionCanBeAssigned(
      day: DayEnum,
      startTime: any,
      endTime: any,
      sessionToAssign: any,
      remainingRooms: any[],
      sessionTimesList: TimeSlot[],
      assignedInstructors: any[]
    ) {
      const errors = {
        instructorNotAvailableDay: 0,
        instructorNotAvailableTime: 0,
        noRoomsAvailable: 0,
        sessionAlreadyAssigned: 0,
        instructorAlreadyAssigned: 0,
        sessionIsSuccessive: 0,
      };
    
      let errorCount = 0;
    
      // 1. Check for available rooms
      if (remainingRooms.length === 0) {
        errors.noRoomsAvailable++;
        errorCount++;
      }
    
      // 2. Check instructor availability by day and time
      if (sessionToAssign?.workingDays && Array.isArray(sessionToAssign.workingDays)) {
        const availableDay = sessionToAssign.workingDays.find(
          (wd: WorkingDay) => wd.day === day
        );
    
        if (!availableDay) {
          errors.instructorNotAvailableDay++;
          errorCount++;
        } else {
          const isTimeAvailable =
            Array.isArray(availableDay.slots) &&
            availableDay.slots.some(
              (slot: TimeSlot) =>
                startTime >= slot.startTime && endTime <= slot.endTime
            );
    
          if (!isTimeAvailable) {
            errors.instructorNotAvailableTime++;
            errorCount++;
          }
        }
      }
    
      // 3. Check if the instructor is already assigned to another session
      if (
        Array.isArray(assignedInstructors) &&
        assignedInstructors.some(
          (instr: any) =>
            instr?._id?.toString() === sessionToAssign?.instructor?._id?.toString()
        )
      ) {
        errors.instructorAlreadyAssigned++;
        errorCount++;
      }
    
      // 4. Check for successive session at the end of the day
      if (sessionToAssign?.hasSuccessiveSessions && Array.isArray(sessionTimesList)) {
        const index = sessionTimesList.findIndex(
          (slot: TimeSlot) => slot.startTime === startTime && slot.endTime === endTime
        );
    
        const isLastSlot = index === sessionTimesList.length - 1;
        if (isLastSlot) {
          errors.sessionIsSuccessive++;
          errorCount++;
        }
      }
    
      return { errorCount, errors };
    }
    
  
    getRandomRoom(rooms:ISalleLycee[], subjectType:SubjectTypeLycee) {
      // You can add filtering logic here (e.g. based on room type)
      return rooms[Math.floor(Math.random() * rooms.length)]
    }
  
 
    
    logSession(session:MinimalSession, didAffect :boolean) {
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
  
  
  
    
  
  
  


