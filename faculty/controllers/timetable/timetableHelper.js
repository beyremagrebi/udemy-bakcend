const DayEnum = require("../../models/timetable/DayEnum");

exports.generateSessions = (timetables, rooms) => {
    let showDebugMessages = true;

    let sessionArray = [];

    let remainingSessions = {};
    let timetableIndex = 0;
    for (let timetable of timetables) {
        remainingSessions[timetable._id] = [];

        for (let subjectInstructor of timetable.class.subjectInstructors) {

            for (let subjectType of subjectInstructor.subject.types) {
                // Get the total number of sessions for the subject
                let totalSessions = subjectType.numberOfSessions

                remainingSessions[timetable._id].push({
                    timetableIndex: timetableIndex,
                    remainingNumberOfSessions: totalSessions,
                    subjectInstructor: subjectInstructor,
                    subjectType: subjectType,
                    subjectName: subjectInstructor.subject.name,
                    didAssignSubjectPerDay: false,
                });
            }
        }

        timetableIndex++;
    }

    // Day loop (Generally 5 days per week)
    for (let day in ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]) {
        if (showDebugMessages) console.log("- Day " + DayEnum[day])

        const sessionDurationInMin = 90; // TODO Replace with the session duration
        const hourlyLoad = {start: '8:30', end: '17:00'}; // TODO Replace with the working hours
        const pauseList = [
            {start: '10:00', end: '10:05'}, // TODO Add the pauses
            {start: '11:35', end: '12:15'}, // TODO Add the pauses
            {start: '13:45', end: '13:50'}, // TODO Add the pauses
            {start: '15:20', end: '15:25'}, // TODO Add the pauses
        ];

        let sessionTimesList = this.calculateSessionTimes(
            sessionDurationInMin,
            hourlyLoad,
            pauseList,
        );

        // Reset didAssignSubjectPerDay for all remainingSessions
        for (let remainingSession in remainingSessions) {
            for (let session of remainingSessions[remainingSession]) {
                session.didAssignSubjectPerDay = false;
            }

            // Shuffle the remaining sessions
            remainingSessions[remainingSession].sort(() => Math.random() - 0.5);
        }

        // Session slots loop (Generally 4 slots per day)
        for (let sessionTimes of sessionTimesList) {
            if (showDebugMessages) console.log("-------------- Time slot " + sessionTimes.start)

            let remainingRooms = rooms;

            // Timetable loop (1 timetable per class)
            let timetableIndex = 0
            let assignedInstructors = [];

            for (let timetable of timetables) {
                if (showDebugMessages) console.log("-------------------------------- Timetable " + timetableIndex)

                let didAssignPerTime = false;

                for (let sessionToAssign of remainingSessions[timetable._id]) {
                    if (
                        !didAssignPerTime &&
                        !sessionToAssign.didAssignSubjectPerDay &&
                        assignedInstructors.indexOf(sessionToAssign.subjectInstructor.instructor) === -1 &&
                        (
                            !sessionToAssign.subjectInstructor.instructor.instructorPlanning ||
                            sessionToAssign.subjectInstructor.instructor.instructorPlanning.workingDays.includes(DayEnum[day])
                        )
                    ) {

                        // If number of sessions is 0, update the remaining sessions
                        // And continue to the next session
                        if (sessionToAssign.remainingNumberOfSessions <= 0) {
                            remainingSessions[timetable._id] = remainingSessions[timetable._id].filter(
                                s => s !== sessionToAssign
                            );
                        } else {
                            // Assign subject to session
                            let selectedRoom = this.getRandomRoom(remainingRooms);

                            if (remainingRooms.length > 0) {
                                if (showDebugMessages) {
                                    console.log(
                                        "------------------------------------------------ Affected subject :",
                                        "|day|" + DayEnum[day] + "| -",
                                        "|subject|" + sessionToAssign.subjectInstructor.subject.name + "| -",
                                        "|type|" + sessionToAssign.subjectType.name + "| -",
                                        "|instructor|" + sessionToAssign.subjectInstructor.instructor.firstName + "| -",
                                        "|room||" + selectedRoom.name + "|",
                                    )
                                }

                                let session = {
                                    day: DayEnum[day],
                                    class: timetable.class,
                                    room: selectedRoom,
                                    subject: sessionToAssign.subjectInstructor.subject,
                                    subjectType: sessionToAssign.subjectType,
                                    instructor: sessionToAssign.subjectInstructor.instructor,
                                    startTime: sessionTimes.start,
                                    endTime: sessionTimes.end,
                                    timetable: timetable._id,
                                };

                                sessionArray.push(session);

                                // Update remaining sessions and remaining rooms
                                if (sessionToAssign.remainingNumberOfSessions === 0.5) {
                                    sessionToAssign.remainingNumberOfSessions =
                                        sessionToAssign.remainingNumberOfSessions - 0.5;
                                } else {
                                    sessionToAssign.remainingNumberOfSessions--;
                                }
                                sessionToAssign.didAssignSubjectPerDay = true;
                                assignedInstructors.push(sessionToAssign.subjectInstructor.instructor);
                                remainingRooms = remainingRooms.filter(r => r !== selectedRoom);
                                didAssignPerTime = true;
                            }
                        }
                    }
                }

                timetableIndex++;
            }
        }
    }

    let remainingSessionsCount = 0;

    // Check if there are any remaining sessions
    for (let timetable of timetables) {
        if (remainingSessions[timetable._id].length > 0) {
            for (let session of remainingSessions[timetable._id]) {
                remainingSessionsCount += session.remainingNumberOfSessions;
            }
        }
    }

    if (remainingSessionsCount > 0) {
        return {
            sessionArray: null,
            message: "There are unassigned sessions",
            unassignedSessionsCount: remainingSessionsCount,
            unassignedSessions: remainingSessions,
        };
    }

    return {sessionArray}
}

exports.calculateSessionTimes = (sessionDurationInMin, hourlyLoad, pauseList) => {
    let times = [];

    const parseTime = (timeStr) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
    };

    const formatTime = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}:${mins < 10 ? '0' : ''}${mins}`;
    };

    const isDuringPause = (startTime, endTime) => {
        return pauseList.some(pause => {
            const pauseStart = parseTime(pause.start);
            const pauseEnd = parseTime(pause.end);
            return (startTime < pauseEnd && endTime > pauseStart);
        });
    };

    let startTime = parseTime(hourlyLoad.start);
    const endTime = parseTime(hourlyLoad.end);

    while (startTime + sessionDurationInMin <= endTime) {
        let sessionEndTime = startTime + sessionDurationInMin;

        // Check if the session overlaps with any pause
        if (isDuringPause(startTime, sessionEndTime)) {
            // Find the next possible start time after the pause
            for (const pause of pauseList) {
                const pauseStart = parseTime(pause.start);
                const pauseEnd = parseTime(pause.end);
                if (startTime < pauseEnd && sessionEndTime > pauseStart) {
                    startTime = pauseEnd;
                    sessionEndTime = startTime + sessionDurationInMin;
                    break;
                }
            }
        } else {
            times.push({
                start: formatTime(startTime),
                end: formatTime(sessionEndTime)
            });
            startTime = sessionEndTime;
        }
    }

    return times;
}

exports.getRandomRoom = (remainingRooms) => {
    if (remainingRooms.length === 0) return null;

    return remainingRooms[Math.floor(Math.random() * remainingRooms.length)];
}

exports.getRandomAvailableDay = (sessions, days) => {
    if (days.length === 0) return null;

    let day = this.getRandomDay(days);

    let remainingDays = days.filter(d => d !== day);

    let existingSessions = sessions.filter(session => session.day === day);
    let availableTime = this.getFirstAvailableHour(existingSessions);

    if (availableTime === 0) {
        return day = this.getRandomAvailableDay(sessions, remainingDays);
    } else {
        return {
            day: day,
            time: availableTime,
        };
    }
}

exports.getRandomDay = (days) => {
    return days[Math.floor(Math.random() * days.length)];
}

exports.getFirstAvailableHour = (sessions) => {
    // Define the working hours
    const hourlyLoad = {start: 9, end: 17};

    // Check each hour in the working hours
    for (let session of sessions) {
        const startHour = parseInt(session.startTime.split(":")[0]);
        const endHour = parseInt(session.endTime.split(":")[0]);

        for (let i = hourlyLoad.start; i < hourlyLoad.end; i++) {
            if (i >= startHour && i < endHour) {
                continue;
            }

            return i;
        }
    }

    return 0;
};
