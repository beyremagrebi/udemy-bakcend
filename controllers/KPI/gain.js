const { default: mongoose } = require("mongoose");
const Facture = require("../../models/Facture");
const moment = require("moment");

//soit pour company-admin ou commercial
exports.getAllGainDeCommercial = async (req, res)=>{
    try{

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid id" });
          }

        const factures = await Facture.find({createdBy : req.params.id}).populate({
            path: "createdBy",
            select: "role",
          });

        let totalGainFacturesCompanyAdmin= 0;
        factures.forEach((facture)=>{
            totalGainFacturesCompanyAdmin += Number(facture.total[0].value.split(" ")[0]);
        })

        res.status(200).send({totalGain : totalGainFacturesCompanyAdmin})

    }catch(err){
        res.status(500).send("Internal Server Error");
    }
}

exports.getAllGainDeCommercials = async (req, res) => {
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
            if (facture.createdBy.role === "company-admin") {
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
            if (facture.createdBy.role === "company-admin") {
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

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getAllGainDeCommercialsMonthly = async (req, res) => {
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
            if (facture.createdBy.role === "company-admin") {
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

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getGainForSpecificMonth = async (req, res) => {
    try {
        // Get the month from the request parameters
        const { month } = req.params;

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
            if (facture.createdBy.role === "company-admin") {
                gainsPerDay[day - 1] += Number(facture.total[0].value.split(" ")[0]);
            }
        });

        // Send the gains per day as response
        res.status(200).json(gainsPerDay);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};




exports.getAllGainMonthlyForCommercial = async (req, res) => {
    try {
        // Initialize an array to store the total gain for each month
        const monthlyGains = Array(12).fill(0);

        const {createdBy} = req.params;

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

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getGainForSpecificMonthForCommercial = async (req, res) => {
    try {
        // Get the month from the request parameters
        const { month } = req.params;

        const {createdBy} = req.params;

        if(!mongoose.Types.ObjectId.isValid(createdBy)){
            return res.status(400).send({message: "Invalid id"})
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

        // Send the gains per day as response
        res.status(200).json(gainsPerDay);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};
