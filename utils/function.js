const mongoose = require ('mongoose')
const moment = require ('moment')
const Facture = require ('../models/Facture')
const Financier = require ('../models/Financier')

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
