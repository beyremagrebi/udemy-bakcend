const Financier = require("../../models/Financier");
const moment = require("moment");

exports.getChargeTotalForYear = async (req, res) => {
    try {
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current year
        const currentYearStart = moment(dateSysteme).startOf('year');
        const currentYearEnd = moment(dateSysteme).subtract(1, 'month').endOf('month'); // Adjusted to the end of the previous month

        // Retrieve data for the current year with type "Fixed" (filtered by createdAt)
        const currentYearDataFixed = await Financier.find({
            type: "Fixed",
            createdAt: {
                $lte: currentYearEnd.toDate() // Filter by createdAt <= currentYearEnd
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

        // Calculate total charge for the current year for fixed type
        let totalChargeCurrentYearForSuperAdmin= 0;
        let totalChargeCurrentYearForCompanyAdmin= 0;
        currentYearDataFixed.forEach(donnee => {
            const createdAtMonth = moment(donnee.createdAt).month() + 1; // Add 1 because month() returns 0-based index
            const currentMonth = moment(dateSysteme).month() + 1;
            const monthsElapsed = currentMonth - createdAtMonth;

            if (monthsElapsed > 0) {
                if(donnee.creerPar.role === "super-admin"){
                    totalChargeCurrentYearForSuperAdmin += donnee.valeur * monthsElapsed;
                }

                if(donnee.creerPar.role === "company-admin"){
                    totalChargeCurrentYearForCompanyAdmin += donnee.valeur * monthsElapsed;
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

        // Create response object
        const response = {
            currentYearChargeForSuperAdmin: totalChargeCurrentYearForSuperAdmin,
            currentYearChargeForCompanyAdmin: totalChargeCurrentYearForCompanyAdmin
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
            createdAt: {
                $lte: currentYearEnd.toDate() // Filter by createdAt <= currentYearEnd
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
            const createdAtMonth = moment(donnee.createdAt).month();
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

        // Create response object
        const response = {
            monthlyChargesForSuperAdmin,
            monthlyChargesForCompanyAdmin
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
            createdAt: {
                $gte: startDate.toDate(),
                $lte: endDate.toDate()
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
            const day = moment(charge.createdAt).date();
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



