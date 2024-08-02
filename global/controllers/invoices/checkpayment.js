const Inscription = require("../../models/Inscription");
const Facture= require("../../models/Facture");
const User = require("../../models/User");
const checkOverduePayments = async () => {
  try {
    // Fetch invoices of type 'Inscription'
    const inscription = await Inscription.find().populate("recipient");
    const factures = await Facture.find().populate("recipient");
    const arrayOFTwo = [...inscription, ...factures];
    console.log(factures);

    let overduePurchases = [];
    let successPurchases = [];

    arrayOFTwo.forEach(facture => {
      facture.purshes.forEach(purchase => {
        const currentDate = new Date();
        const endDate = purchase.endDate;

        const currentDay = currentDate.toString().split("-");

        const yearsDifference = currentDate.getFullYear() - Number(endDate.split("/")[2])
        console.log("currentDate", currentDate, "currentYear:", currentDate.getFullYear())
        console.log("endDate", endDate, "endYear:", Number(endDate.split("/")[2]))


        const monthsDifference = currentDate.getMonth() + 1 - Number(endDate.split("/")[1]);
        console.log("currentDate", currentDate, "currentMonth:", currentDate.getMonth() + 1)
        console.log("enddatees", endDate, "endMonth:", Number(endDate.split("/")[1]))
        const daysDifference = Number(currentDay[0].split(" ")[2]) - Number(endDate.split("/")[0]);
        console.log("currentdate", currentDate, "currentday", Number(currentDay[0].split(" ")[2]))
        console.log("enddatees", endDate, "endday", Number(endDate.split("/")[0]))



        console.log("Years", yearsDifference)
        console.log("months", monthsDifference)
        console.log("days", daysDifference)
        let isOverdue = false;



        if (yearsDifference > 0) { isOverdue = true; } else if (yearsDifference < 0) { isOverdue = false }
        else if (yearsDifference === 0) {
          if (monthsDifference > 0) { isOverdue = true; } else if (monthsDifference < 0) { isOverdue = false }
          else if (monthsDifference === 0) {
            if (daysDifference > 0) { isOverdue = true; } else { isOverdue = false }
          }

        }

        console.log(isOverdue)

        if (
          (purchase.statusPayment === "unpaid" || purchase.statusPayment === "en cours") &&
          isOverdue
        ) {
          overduePurchases.push({
            factureId: facture._id,
            numeration: facture.numeration,
            statusPayment: purchase.statusPayment,
            endDate: purchase.endDate,
            recipientName: facture.recipient.name,
            recipientId: facture.recipient.id ? facture.recipient.id._id : null,
            email: facture.recipient.email,
            isOverdue,

          });
        } else {
          successPurchases.push({
            factureId: facture._id,
            numeration: facture.numeration,
            statusPayment: purchase.statusPayment,
            endDate: purchase.endDate,
            recipientName: facture.recipient.name,
            recipientId: facture.recipient.id ? facture.recipient.id._id : null,
            email: facture.recipient.email,
            daysDifference,
            monthsDifference,
            yearsDifference,
            isOverdue,
          });
        }
      });
    });

    if (overduePurchases.length > 0) {
      return {
        success: false,
        message: "You should pay for the following overdue unpaid purchases.",
        overduePurchases,

      }

    } else {
      return {
        success: true,
        successPurchases,
      };
    }
  } catch (err) {
    console.error("Error fetching factures:", err);
    throw new Error(err);
  }
};

const getOverduePayments = async (req, res) => {
  try {
    const {id} = req.params;
    const inscriptions = await Inscription.find({ "recipient.id": id  }).populate("recipient");
    const factures = await Facture.find({"recipient.id": id }).populate("recipient");
    const arrayOFTwo = [...inscriptions, ...factures];

    let overduePurchases = [];
    let successPurchases = [];

    arrayOFTwo.forEach(facture => {
      facture.purshes.forEach(purchase => {
        const currentDate = new Date();
        const endDate = purchase.endDate;

        const currentDay = currentDate.toString().split("-");

        const yearsDifference = currentDate.getFullYear() - Number(endDate.split("/")[2])
        console.log("currentDate", currentDate, "currentYear:", currentDate.getFullYear())
        console.log("endDate", endDate, "endYear:", Number(endDate.split("/")[2]))


        const monthsDifference = currentDate.getMonth() + 1 - Number(endDate.split("/")[1]);
        console.log("currentDate", currentDate, "currentMonth:", currentDate.getMonth() + 1)
        console.log("enddatees", endDate, "endMonth:", Number(endDate.split("/")[1]))
        const daysDifference = Number(currentDay[0].split(" ")[2]) - Number(endDate.split("/")[0]);
        console.log("currentdate", currentDate, "currentday", Number(currentDay[0].split(" ")[2]))
        console.log("enddatees", endDate, "endday", Number(endDate.split("/")[0]))



        console.log("Years", yearsDifference)
        console.log("months", monthsDifference)
        console.log("days", daysDifference)
        let isOverdue = false;



        if (yearsDifference > 0) { isOverdue = true; } else if (yearsDifference < 0) { isOverdue = false }
        else if (yearsDifference === 0) {
          if (monthsDifference > 0) { isOverdue = true; } else if (monthsDifference < 0) { isOverdue = false }
          else if (monthsDifference === 0) {
            if (daysDifference > 0) { isOverdue = true; } else { isOverdue = false }
          }

        }

        if (
          (purchase.statusPayment === "unpaid" || purchase.statusPayment === "en cours") &&
          isOverdue
        ) {
          overduePurchases.push({
            factureId: facture._id,
            numeration: facture.numeration,
            statusPayment: purchase.statusPayment,
            endDate: purchase.endDate,
            recipientName: facture.recipient.name,
            recipientId: facture.recipient.id ? facture.recipient.id._id : null,
            email: facture.recipient.email,
            isOverdue,

          });
        } else {
          successPurchases.push({
            factureId: facture._id,
            numeration: facture.numeration,
            statusPayment: purchase.statusPayment,
            endDate: purchase.endDate,
            recipientName: facture.recipient.name,
            recipientId: facture.recipient.id ? facture.recipient.id._id : null,
            email: facture.recipient.email,
            daysDifference,
            monthsDifference,
            yearsDifference,
            isOverdue,
          });
        }
      });
    });

    console.log("successPurchases",successPurchases)
        console.log(overduePurchases.length)
    if (overduePurchases.length === 0) {
      const user = await User.findById(id);
      if (user && user.etat === "desactive") {
        user.etat = "active";
        await user.save();
        res.status(200).json({ status: true, message: "User status updated to active" });
      } else {
        res.status(200).json({ status: false, message: "User status is already active or user not found" });
      }
    } else {
      res.status(200).json({ overduePurchases, successPurchases });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
 checkOverduePayments,getOverduePayments
};


