const moment = require("moment");
const Devis = require("../../models/Devis");

exports.getDevisCountCurrentYear = async (req, res) => {
    try {
       

        const currentYearStart = moment().startOf('year').toDate();
        const currentYearEnd = moment().endOf('year').toDate();

        const devis = await Devis.find({
            createdAt: { $gte: currentYearStart, $lte: currentYearEnd },
        }).populate({
            path: 'createdBy enterpriseId',
            select: 'enterpriseId'
        });

        const countDevisCurrentYear = devis.filter(devis => devis.enterpriseId && devis.enterpriseId._id.equals(req.user.enterpriseId)).length;

        res.status(200).send({
            count: countDevisCurrentYear
        });
    } catch (err) {
        res.status(500).send({ message: "Internal Server Error", error: err.message });
    }
};

exports.getDevisCountCurrentMonth = async (req, res) => {
    try {
      

        const currentMonthStart = moment().startOf('month').toDate();
        const currentMonthEnd = moment().endOf('month').toDate();

        const devis = await Devis.find({
            createdAt: { $gte: currentMonthStart, $lte: currentMonthEnd },
        }).populate({
            path: 'createdBy enterpriseId',
            select: 'enterpriseId'
        });

        const countDevisCurrentMonth = devis.filter(devis => devis.enterpriseId && devis.enterpriseId._id.equals(req.user.enterpriseId)).length;

        res.status(200).send({
            count: countDevisCurrentMonth
        });
    } catch (err) {
        res.status(500).send({ message: "Internal Server Error", error: err.message });
    }
};
