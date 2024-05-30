const mongoose = require ('mongoose')
const moment = require ('moment')
const Facture = require ('../global/models/Facture')
const Financier = require ('../global/models/Financier')

exports.calculeGainCompanyadminYearly = async (userId) => {
    try {
        // Validate the user ID
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid user ID");
        }
        
        // Get the current year
        const currentYear = moment().year();

        // Define the start and end dates for the current year
        const currentYearStart = moment().startOf('year');
        const currentYearEnd = moment().endOf('year');

        // Define the start and end dates for the previous year
        const previousYearStart = moment().subtract(1, 'year').startOf('year');
        const previousYearEnd = moment().subtract(1, 'year').endOf('year');

        // Query factures for the current year
        const currentYearFactures = await Facture.find({
            createdBy: userId,
            createdAt: { $gte: currentYearStart.toDate(), $lte: currentYearEnd.toDate() }
        });

        // Query factures for the previous year
        const previousYearFactures = await Facture.find({
            createdBy: userId,
            createdAt: { $gte: previousYearStart.toDate(), $lte: previousYearEnd.toDate() }
        });

        // Calculate total gains for the current year
        const totalGainCurrentYear = currentYearFactures.reduce((acc, facture) => {
            return acc + parseFloat(facture.total[0].value);
        }, 0);

        // Calculate total gains for the previous year
        const totalGainPreviousYear = previousYearFactures.reduce((acc, facture) => {
            return acc + parseFloat(facture.total[0].value);

        
        }, 0);

        

        return { totalGainPreviousYear: totalGainPreviousYear, totalGainCurrentYear: totalGainCurrentYear };
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculeGainCompanyadminMonthly = async (userId) => {
    try {
        // Validate the user ID
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid user ID");
        }

        // Get the current month and year
        const currentMonth = moment().month();
        const currentYear = moment().year();

        // Define the start and end dates for the current month
        const currentMonthStart = moment().startOf('month');
        const currentMonthEnd = moment().endOf('month');

        // Define the start and end dates for the previous month
        const previousMonthStart = moment().subtract(1, 'month').startOf('month');
        const previousMonthEnd = moment().subtract(1, 'month').endOf('month');

        // Query factures for the current month
        const currentMonthFactures = await Facture.find({
            createdBy: userId,
            createdAt: { $gte: currentMonthStart.toDate(), $lte: currentMonthEnd.toDate() }
        });

        // Query factures for the previous month
        const previousMonthFactures = await Facture.find({
            createdBy: userId,
            createdAt: { $gte: previousMonthStart.toDate(), $lte: previousMonthEnd.toDate() }
        });

        // Calculate total gains for the current month
        const totalGainCurrentMonth = currentMonthFactures.reduce((acc, facture) => {
            return acc + parseFloat(facture.total[0].value);
        }, 0);

        // Calculate total gains for the previous month
        const totalGainPreviousMonth = previousMonthFactures.reduce((acc, facture) => {
            return acc + parseFloat(facture.total[0].value);
        }, 0);

        const percentageDifference = ((totalGainCurrentMonth - totalGainPreviousMonth) / totalGainPreviousMonth) * 100;
        const roundedPercentageDifference = percentageDifference.toFixed(2) + '%';


        

        return { totalGainPreviousMonth: totalGainPreviousMonth, totalGainCurrentMonth: totalGainCurrentMonth , percentageDifferenceMonth:roundedPercentageDifference};
    } catch (err) {
        throw new Error(err.message);
    }
};


exports.calculeChargesYearly = async (userId) => {
    try {
        // Validate the user ID
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid user ID");
        }

        // Get the current year
        const currentYear = moment().year();

        // Define the start and end dates for the current year
        const currentYearStart = moment().startOf('year');
        const currentYearEnd = moment().endOf('year');

        // Define the start and end dates for the previous year
        const previousYearStart = moment().subtract(1, 'year').startOf('year');
        const previousYearEnd = moment().subtract(1, 'year').endOf('year');

        // Query finances for the current year
        const currentYearCharges = await Financier.find({
            creerPar: userId,
            createdAt: { $gte: currentYearStart.toDate(), $lte: currentYearEnd.toDate() }
        });

        // Query finances for the previous year
        const previousYearCharges = await Financier.find({
            creerPar: userId,
            createdAt: { $gte: previousYearStart.toDate(), $lte: previousYearEnd.toDate() }
        });

        // Calculate total charges for the current year
        const totalChargesCurrentYear = currentYearCharges.reduce((acc, charge) => {
            return acc + charge.valeur;
        }, 0);

        // Calculate total charges for the previous year
        const totalChargesPreviousYear = previousYearCharges.reduce((acc, charge) => {
            return acc + charge.valeur;
        }, 0);

        return { totalChargesPreviousYear: totalChargesPreviousYear, totalChargesCurrentYear: totalChargesCurrentYear };
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculeChargesMonthly = async (userId) => {
    try {
        // Validate the user ID
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid user ID");
        }

        // Get the current month and year
        const currentMonth = moment().month() + 1; // months are zero-based
        const currentYear = moment().year();

        // Define the start and end dates for the current month
        const currentMonthStart = moment().startOf('month');
        const currentMonthEnd = moment().endOf('month');

        // Define the start and end dates for the previous month
        const previousMonthStart = moment().subtract(1, 'month').startOf('month');
        const previousMonthEnd = moment().subtract(1, 'month').endOf('month');

        // Query finances for the current month
        const currentMonthCharges = await Financier.find({
            creerPar: userId,
            createdAt: { $gte: currentMonthStart.toDate(), $lte: currentMonthEnd.toDate() }
        });

        // Query finances for the previous month
        const previousMonthCharges = await Financier.find({
            creerPar: userId,
            createdAt: { $gte: previousMonthStart.toDate(), $lte: previousMonthEnd.toDate() }
        });

        // Calculate total charges for the current month
        const totalChargesCurrentMonth = currentMonthCharges.reduce((acc, charge) => {
            return acc + charge.valeur;
        }, 0);

        // Calculate total charges for the previous month
        const totalChargesPreviousMonth = previousMonthCharges.reduce((acc, charge) => {
            return acc + charge.valeur;
        }, 0);

        const percentageDifference = ((totalChargesCurrentMonth - totalChargesPreviousMonth) / totalChargesPreviousMonth) * 100;
        const roundedPercentageDifference = percentageDifference.toFixed(2) + '%';


        return { previousMonth: totalChargesPreviousMonth, currentMonth: totalChargesCurrentMonth , percentageDifferenceMonth : roundedPercentageDifference };
    } catch (err) {
        throw new Error(err.message);
    }
};


exports.calculAllGainDeCommercial = async (userId) => {
    try {
        // Validate the user ID
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid user ID");
        }

        const factures = await Facture.find({createdBy : userId}).populate({
            path: "createdBy",
            select: "role",
          });

        let totalGainFacturesCommercial= 0;
        factures.forEach((facture)=>{
            totalGainFacturesCommercial += Number(facture.total[0].value.split(" ")[0]);
        })

        return {totalGain : totalGainFacturesCommercial}
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculAllGainDeCommercials = async () => {
    try {
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current year
        const currentYearStart = moment(dateSysteme).startOf('year');
        const currentYearEnd = moment(dateSysteme).endOf('year');

        // Calculate the start and end dates for the previous year
        const previousYearStart = moment(currentYearStart).subtract(1, 'years').startOf('year');
        const previousYearEnd = moment(currentYearStart).subtract(1, 'years').endOf('year');

        // Retrieve factures for the current year
        const currentYearFactures = await Facture.find({
            createdAt: {
                $gte: currentYearStart.toDate(),
                $lte: currentYearEnd.toDate()
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        // Calculate total gain for the current year
        let totalGainCurrentYear = 0;
        currentYearFactures.forEach((facture) => {
            if (facture.createdBy.role === "commercial") {
                totalGainCurrentYear += Number(facture.total[0].value.split(" ")[0]);
            }
        });

        // Retrieve factures for the previous year
        const previousYearFactures = await Facture.find({
            createdAt: {
                $gte: previousYearStart.toDate(),
                $lte: previousYearEnd.toDate()
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        // Calculate total gain for the previous year
        let totalGainPreviousYear = 0;
        previousYearFactures.forEach((facture) => {
            if (facture.createdBy.role === "commercial") {
                totalGainPreviousYear += Number(facture.total[0].value.split(" ")[0]);
            }
        });

        // Calculate percentage difference between previous year and current year gains
        let percentageDifference = ((totalGainCurrentYear - totalGainPreviousYear) / Math.abs(totalGainCurrentYear)) * 100;
        if(totalGainPreviousYear === 0 && totalGainCurrentYear === 0 ){
            percentageDifference = "0%";
        }else if(totalGainCurrentYear === 0 && totalGainPreviousYear !== 0){
            percentageDifference = "-100%";
        }else {
            percentageDifference = Math.floor(percentageDifference * 100) / 100 + "%";  
        }

        // Create response object
        const response = {
            currentYearGain: totalGainCurrentYear,
            previousYearGain: totalGainPreviousYear,
            percentageDifference: percentageDifference
        };

        return response 
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculAllGainDeCommercialsMonthly = async () => {
    try {
        // Initialize an array to store the total gain for each month
        const monthlyGains = Array(12).fill(0);

        // Retrieve factures for the current month
        const factures = await Facture.find().populate({
            path: "createdBy",
            select: "role",
        });

        // Calculate total gain for each month
        factures.forEach((facture) => {
            const month = moment(facture.createdAt).month();
            if (facture.createdBy.role === "commercial") {
                monthlyGains[month] += Number(facture.total[0].value.split(" ")[0]);
            }
        });

         // Get the current month
         const currentMonth = moment().month();
        
         // Calculate the gain for the current month
         const currentMonthGain = monthlyGains[currentMonth];
         
         // Calculate the gain for the previous month
         const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
         const previousMonthGain = monthlyGains[previousMonth];
 
         // Calculate the percentage difference between the current month and the previous month
         let percentageDifference = 0;
         if (previousMonthGain !== 0 && currentMonthGain === 0) {
             percentageDifference = -100;
         }else if(previousMonthGain === 0 && currentMonthGain !==0){
            percentageDifference = 100;
         }else if(previousMonthGain === 0 && currentMonthGain === 0){
            percentageDifference = 0;
         }else{
            const diff = currentMonthGain - previousMonthGain;
            const maxGain = Math.max(Math.abs(currentMonthGain), Math.abs(previousMonthGain));
            percentageDifference = (diff / maxGain) * 100;
         }
         // Round the percentageDifference to two decimal places
        percentageDifference = parseFloat(percentageDifference.toFixed(2));
 

        // Create response object
        const response = {
            monthlyGains,
            currentMonthGain,
            percentageDifference : percentageDifference + "%"
        };

        return response 
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculGainForSpecificMonth = async (month) => {
    try {
        // Get the current year
        const currentYear = moment().year();

        // Calculate the start and end dates for the selected month
        const startDate = moment(`${currentYear}-${month}-01`);
        const endDate = moment(startDate).endOf('month');

        // Initialize an array to store the total gain for each day of the month
        const gainsPerDay = Array(endDate.date()).fill(0);

        // Retrieve factures for the selected month
        const factures = await Facture.find({
            createdAt: {
                $gte: startDate.toDate(),
                $lte: endDate.toDate()
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        // Calculate total gain for each day of the selected month
        factures.forEach((facture) => {
            const day = moment(facture.createdAt).date();
            if (facture.createdBy.role === "commercial") {
                gainsPerDay[day - 1] += Number(facture.total[0].value.split(" ")[0]);
            }
        });

        return gainsPerDay;
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculAllGainMonthlyForCommercial = async (createdBy) => {
    try {
        // Initialize an array to store the total gain for each month
        const monthlyGains = Array(12).fill(0);

        // Retrieve factures for the current month
        const factures = await Facture.find({createdBy : createdBy})

        // Calculate total gain for each month
        factures.forEach((facture) => {
            const month = moment(facture.createdAt).month();
            monthlyGains[month] += Number(facture.total[0].value.split(" ")[0]);
        });

        // Create response object
        const response = {
            monthlyGains
        };
        return response
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculGainForSpecificMonthForCommercial = async (month, createdBy) => {
    try {
        if(!mongoose.Types.ObjectId.isValid(createdBy)){
            throw new Error("Invalid user ID");
        }

        // Get the current year
        const currentYear = moment().year();

        // Calculate the start and end dates for the selected month
        const startDate = moment(`${currentYear}-${month}-01`);
        const endDate = moment(startDate).endOf('month');

        // Initialize an array to store the total gain for each day of the month
        const gainsPerDay = Array(endDate.date()).fill(0);

        // Retrieve factures for the selected month
        const factures = await Facture.find({
            createdBy : createdBy,
            createdAt: {
                $gte: startDate.toDate(),
                $lte: endDate.toDate()
            }
        });

        // Calculate total gain for each day of the selected month
        factures.forEach((facture) => {
            const day = moment(facture.createdAt).date();
            gainsPerDay[day - 1] += Number(facture.total[0].value.split(" ")[0]);
        });


        return gainsPerDay
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculChargeTotalForYear = async () => {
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

        return response
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculCurrentMonthCharge = async () => {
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

        return response
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculChargeTotalForEveryMonthCurrentYear = async () => {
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

        return response;
    } catch (err) {
        throw new Error(err.message);
    }
};

exports.calculChargeForSpecificMonth = async (month) => {
    try {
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

        return {
            chargesPerDayForSuperAdmin,
            chargesPerDayForCompanyAdmin
        }
    } catch (err) {
        throw new Error(err.message);
    }
};

