exports.getRandomAvailableDay = (sessions, days) => {
    if (days.length === 0) return null;

    let day = this.getRandomDay(days);

    console.log("Day: ", day)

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
