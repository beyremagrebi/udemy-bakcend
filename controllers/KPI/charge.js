const Financier = require("../../models/Financier");
const moment = require("moment");

exports.getChargeTotalForYear = async (req, res) => {
    try {
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current year
        const currentYearStart = moment(dateSysteme).startOf('year');
        const currentYearEnd = moment(dateSysteme).subtract(1, 'month').endOf('month'); // Adjusted to the end of the previous month

        // Calculate the start and end dates for the previous year
        const previousYearStart = moment().subtract(1, 'year').startOf('year');
        const previousYearEnd = moment().subtract(1, 'year').endOf('year');

        // Retrieve data for the current year with type "Fixed" (filtered by createdAt)
        const currentYearDataFixed = await Financier.find({
            type: "Fixed",
            // createdAt: {
            //     // $gte: currentYearStart.toDate(),
            //     $lte: currentYearEnd.toDate() // Filter by createdAt <= currentYearEnd
            // }
            date: {
                // $gte: currentYearStart.format("YYYY-MM-DD"),
                $lte: currentYearEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });

        // Retrieve data for the current year with type "Variable" (filtered by date)
        const currentYearDataVariable = await Financier.find({
            type: "Variable",
            date: {
                $gte: currentYearStart.format("YYYY-MM-DD"),
                $lte: currentYearEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });

        // Retrieve data for the previous year with type "Fixed" (filtered by createdAt)
        const previousYearDataFixed = await Financier.find({
            type: "Fixed",
            date: {
                $gte: previousYearStart.format("YYYY-MM-DD"),
                $lte: previousYearEnd.format("YYYY-MM-DD")
            }
            // createdAt: {
            //     $gte: previousYearStart.toDate(), // Filter by createdAt >= previousYearStart
            //     $lte: previousYearEnd.toDate() // Filter by createdAt <= previousYearEnd
            // }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });


        // Retrieve data for the previous year with type "Variable" (filtered by date)
        const previousYearDataVariable = await Financier.find({
            type: "Variable",
            date: {
                $gte: previousYearStart.format("YYYY-MM-DD"),
                $lte: previousYearEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });


       // Calculate total charge for the current year for fixed type
        let totalChargeCurrentYearForSuperAdmin = 0;
        let totalChargeCurrentYearForCompanyAdmin = 0;
        currentYearDataFixed.forEach(donnee => {
            const createdAtMonth = moment(donnee.date).month() + 1; // Add 1 because month() returns 0-based index
            const createdAtYear = moment(donnee.date).year();
            const currentMonth = moment(dateSysteme).month() + 1;
            const currentYear = moment(dateSysteme).year();
        
            // Check if the expense was created in a previous year and is still ongoing into the current year
            if (createdAtYear < currentYear || (createdAtYear === currentYear && createdAtMonth < currentMonth)) {
                // Calculate the number of months the expense has been active in the current year up to the end of the previous month
                let monthsElapsed = 0;
                if(currentYear - createdAtYear > 0){
                    monthsElapsed = currentMonth - 1;
                }else{
                    monthsElapsed = currentMonth - createdAtMonth;
                } 
        
                if (monthsElapsed > 0) {
                    if(donnee.creerPar.role === "super-admin"){
                        totalChargeCurrentYearForSuperAdmin += donnee.valeur * monthsElapsed;
                        }
        
                    if(donnee.creerPar.role === "company-admin"){
                        totalChargeCurrentYearForCompanyAdmin += donnee.valeur * monthsElapsed;
                    }
                }
            }
        });

        // Calculate total charge for the current year for variable type
        currentYearDataVariable.forEach(donnee => {
            if(donnee.creerPar.role === "super-admin"){
                totalChargeCurrentYearForSuperAdmin += donnee.valeur;
            }

            if(donnee.creerPar.role === "company-admin"){
                totalChargeCurrentYearForCompanyAdmin += donnee.valeur;
            }
        });

        // Calculate total charge for the previous year for fixed type
        let totalChargePreviousYearForSuperAdmin = 0;
        let totalChargePreviousYearForCompanyAdmin = 0;
        previousYearDataFixed.forEach(donnee => {
            const createdAtMonth = moment(donnee.date).month() + 1; // Add 1 because month() returns 0-based index
            const createdAtYear = moment(donnee.date).year();
            const monthsElapsed = 12 - createdAtMonth; // Number of months remaining in the year
        
            if (monthsElapsed > 0 && createdAtYear === previousYearStart.year()) { // Check if entry is in the previous year
                if (donnee.creerPar.role === "super-admin") {
                    totalChargePreviousYearForSuperAdmin += donnee.valeur * monthsElapsed;
                }
        
                if (donnee.creerPar.role === "company-admin") {
                    totalChargePreviousYearForCompanyAdmin += donnee.valeur * monthsElapsed;
                }
            }
        });

        // Calculate total charge for the previous year for variable type
        previousYearDataVariable.forEach(donnee => {
            if(donnee.creerPar.role === "super-admin"){
                totalChargePreviousYearForSuperAdmin += donnee.valeur;
            }

            if(donnee.creerPar.role === "company-admin"){
                totalChargePreviousYearForCompanyAdmin += donnee.valeur;
            }
        });

        // Calculate the percentage change between current and previous year charges
        let percentageChargeSuperAdmin = 0;
        let percentageChargeCompanyAdmin = 0;

        if (totalChargePreviousYearForSuperAdmin === 0 && totalChargeCurrentYearForSuperAdmin !== 0) {
            percentageChargeSuperAdmin = 100;
        } else if (totalChargePreviousYearForSuperAdmin === 0 && totalChargeCurrentYearForSuperAdmin === 0) {
            percentageChargeSuperAdmin = 0;
        }else{
            percentageChargeSuperAdmin = ((totalChargePreviousYearForSuperAdmin - totalChargeCurrentYearForSuperAdmin ) / totalChargeCurrentYearForSuperAdmin) * 100;
            percentageChargeSuperAdmin = parseFloat(percentageChargeSuperAdmin.toFixed(2)).toString();
        }

        if (totalChargePreviousYearForCompanyAdmin === 0 && totalChargeCurrentYearForCompanyAdmin !== 0) {
            percentageChargeCompanyAdmin = 100;
        } else if (totalChargePreviousYearForCompanyAdmin === 0 && totalChargeCurrentYearForCompanyAdmin === 0){
            percentageChargeCompanyAdmin = 0;
        }else {
            percentageChargeCompanyAdmin = ((totalChargePreviousYearForCompanyAdmin - totalChargeCurrentYearForCompanyAdmin) / totalChargeCurrentYearForCompanyAdmin) * 100;
            percentageChargeCompanyAdmin = parseFloat(percentageChargeCompanyAdmin.toFixed(2)).toString();
        }

        // Create response object
        const response = {
            currentYearChargeForSuperAdmin: totalChargeCurrentYearForSuperAdmin,
            currentYearChargeForCompanyAdmin: totalChargeCurrentYearForCompanyAdmin,
            previousYearChargeForSuperAdmin: totalChargePreviousYearForSuperAdmin,
            previousYearChargeForCompanyAdmin: totalChargePreviousYearForCompanyAdmin,
            percentageChargeForSuperAdmin: percentageChargeSuperAdmin + "%",
            percentageChargeForCompanyAdmin: percentageChargeCompanyAdmin + "%"
        };

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getCurrentMonthCharge = async (req, res) => {
    try {
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current month
        const currentMonthStart = moment(dateSysteme).startOf('month');
        const currentMonthEnd = moment(dateSysteme).endOf('month');

        // Retrieve data for the current month with type "Fixed" (filtered by createdAt)
        const currentMonthDataFixed = await Financier.find({
            type: "Fixed",
            // createdAt: {
            //     $lt: currentMonthEnd.toDate() // Filter by createdAt < currentMonthStart
            // }
            date: {
                $lte: currentMonthEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path: "creerPar",
            select: "role -_id"
        });

        // Retrieve data for the current month with type "Variable" (filtered by date)
        const currentMonthDataVariable = await Financier.find({
            type: "Variable",
            date: {
                $gte: currentMonthStart.format("YYYY-MM-DD"),
                $lte: currentMonthEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path: "creerPar",
            select: "role -_id"
        });

        // Calculate total charge for the current month for fixed type
        let totalChargeCurrentMonthForSuperAdmin = 0;
        let totalChargeCurrentMonthForCompanyAdmin = 0;
        currentMonthDataFixed.forEach(donnee => {
            if (donnee.creerPar.role === "super-admin") {
                totalChargeCurrentMonthForSuperAdmin += donnee.valeur;
            }

            if (donnee.creerPar.role === "company-admin") {
                totalChargeCurrentMonthForCompanyAdmin += donnee.valeur;
            }
        });

        // Calculate total charge for the current month for variable type
        currentMonthDataVariable.forEach(donnee => {
            if (donnee.creerPar.role === "super-admin") {
                totalChargeCurrentMonthForSuperAdmin += donnee.valeur;
            }

            if (donnee.creerPar.role === "company-admin") {
                totalChargeCurrentMonthForCompanyAdmin += donnee.valeur;
            }
        });

        // Create response object
        const response = {
            currentMonthChargeForSuperAdmin: totalChargeCurrentMonthForSuperAdmin,
            currentMonthChargeForCompanyAdmin: totalChargeCurrentMonthForCompanyAdmin
        };

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};


exports.getChargeTotalForEveryMonthCurrentYear = async (req, res) => {
    try {
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current year
        const currentYearStart = moment(dateSysteme).startOf('year');
        const currentYearEnd = moment(dateSysteme).endOf('year');

        // Initialize array to store total charges for each month
        const monthlyChargesForSuperAdmin = Array(12).fill(0);
        const monthlyChargesForCompanyAdmin = Array(12).fill(0);

        // Retrieve data for the current year with type "Fixed"
        const currentYearDataFixed = await Financier.find({
            type: "Fixed",
            // createdAt: {
            //     $lte: currentYearEnd.toDate() // Filter by createdAt <= currentYearEnd
            // }
            date: {
                $lte: currentYearEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });

        // Retrieve data for the current year with type "Variable"
        const currentYearDataVariable = await Financier.find({
            type: "Variable",
            date: {
                $gte: currentYearStart.format("YYYY-MM-DD"),
                $lte: currentYearEnd.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });

        // Update the monthly charges array based on the currentYearDataFixed
        currentYearDataFixed.forEach(donnee => {
            const createdAtMonth = moment(donnee.date).month();
            if (donnee.creerPar.role === "super-admin") {
                for(let i =createdAtMonth ; i <12 ; i++){
                    monthlyChargesForSuperAdmin[i] += donnee.valeur;
                }
            }
            if (donnee.creerPar.role === "company-admin") {
                for(let i =createdAtMonth ; i <12 ; i++){
                    monthlyChargesForCompanyAdmin[i] += donnee.valeur;
                }
            }
        });

        // Update the monthly charges array based on the currentYearDataVariable
        currentYearDataVariable.forEach(donnee => {
            const month = moment(donnee.date).month();
            if (donnee.creerPar.role === "super-admin") {
                monthlyChargesForSuperAdmin[month] += donnee.valeur;
            }
            if (donnee.creerPar.role === "company-admin") {
                monthlyChargesForCompanyAdmin[month] += donnee.valeur;
            }
        });

        const currentMonthCharges = monthlyChargesForSuperAdmin[moment().month()];
        const previousMonth = moment().subtract(1, 'months').month();
        const previousMonthCharges = monthlyChargesForSuperAdmin[previousMonth];
    // Calculate the percentage difference between the current month and the previous month
    let percentageDifference = 0;
    if (previousMonthCharges !== 0 && currentMonthCharges === 0) {
        percentageDifference = -100;
    } else if (previousMonthCharges === 0 && currentMonthCharges !== 0) {
        percentageDifference = 100;
    } else if (previousMonthCharges === 0 && currentMonthCharges === 0) {
        percentageDifference = 0;
    } else {
        const diff = currentMonthCharges - previousMonthCharges;
        const maxCharges = Math.max(Math.abs(currentMonthCharges), Math.abs(previousMonthCharges));
        percentageDifference = (diff / maxCharges) * 100;
    }

    // // Adjust the percentage difference to reflect a negative value if the current month's charges are less than the previous month's charges
    // if (currentMonthCharges < previousMonthCharges) {
    //     percentageDifference *= -1;
    // }


        // Round the percentageDifference to two decimal places
        percentageDifference = parseFloat(percentageDifference.toFixed(2));


        // Create response object
        const response = {
            monthlyChargesForSuperAdmin,
            monthlyChargesForCompanyAdmin,
            currentMonthCharges,
            previousMonthCharges,
            percentageDifference: percentageDifference + "%",
        };

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getChargeForSpecificMonth = async (req, res) => {
    try {
        // Get the month from the request parameters
        const { month } = req.params;

        // Get the current year
        const currentYear = moment().year();

        // Calculate the start and end dates for the selected month
        const startDate = moment(`${currentYear}-${month}-01`);
        const endDate = moment(startDate).endOf('month');

        // Retrieve data for the selected month with type "Fixed"
        const fixedCharges = await Financier.find({
            type: "Fixed",
            // createdAt: {
            //     $gte: startDate.toDate(),
            //     $lte: endDate.toDate()
            // }
            date: {
                // $gte: startDate.format("YYYY-MM-DD"),
                $lte: endDate.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });

        // Retrieve data for the selected month with type "Variable"
        const variableCharges = await Financier.find({
            type: "Variable",
            date: {
                $gte: startDate.format("YYYY-MM-DD"),
                $lte: endDate.format("YYYY-MM-DD")
            }
        }).populate({
            path:"creerPar",
            select:"role -_id"
        });

        // Initialize an array to store the charge for each day of the month
        const chargesPerDayForSuperAdmin = Array(endDate.date()).fill(0);
        const chargesPerDayForCompanyAdmin = Array(endDate.date()).fill(0);

        // Calculate the total charge for each day for Fixed charges
        fixedCharges.forEach(charge => {
            const day = moment(charge.date).date();
            if (charge.creerPar.role === "super-admin") {
                chargesPerDayForSuperAdmin[day - 1] += charge.valeur;
            } else if (charge.creerPar.role === "company-admin") {
                chargesPerDayForCompanyAdmin[day - 1] += charge.valeur;
            }
        });

        // Calculate the total charge for each day for Variable charges
        variableCharges.forEach(charge => {
            const day = moment(charge.date).date();
            if (charge.creerPar.role === "super-admin") {
                chargesPerDayForSuperAdmin[day - 1] += charge.valeur;
            } else if (charge.creerPar.role === "company-admin") {
                chargesPerDayForCompanyAdmin[day - 1] += charge.valeur;
            }
        });

        // Send the charges per day as response
        res.status(200).json({
            chargesPerDayForSuperAdmin,
            chargesPerDayForCompanyAdmin
        });
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};



