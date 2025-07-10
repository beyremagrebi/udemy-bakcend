const path = require('path');
const mongoose = require('mongoose');
const DevisModel = require('../../models/Devis');

const getDevisById = async (req, res) => {
  try {
    const id = req.params.id;
    const resType = req.query.resType === 'pdf' ? 'pdf' : 'json';

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid devis id" });
    }

    const devis = await DevisModel.findById(id).populate("facilityId");

    if (!devis) {
      return res.status(400).json({ message: `Il n'y a pas de devis avec l'identifiant donné: ${id}` });
    }

    if (resType === 'json') {
      return res.status(200).json(devis);
    } else {
      const quotionPdf = path.join(process.env.UPLOADS_FOLDER, `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ? "000000000000000000000000" : devis.enterpriseId}`, 'invoices', `${devis.numeration}.pdf`);
      return res.status(200).sendFile(quotionPdf);
    }
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `Internal Server Error 500` });
  }
};

const getDevisByEnterpriseId = async (req, res) => {
  try {
    const { id } = req.params;
    const { etat, numDevis, clientname, startDate, endDate, paymentModality, minAmount, maxAmount } = req.query;

    const { page = 1, limit = 10 } = req.query; // default page and limit if not provided

    // Validate the enterprise ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid enterprise id" });
    }

    // Initialize query object with enterprise filter
    let query = { enterpriseId: id };
    if (numDevis) query.numeration = numDevis;
    if (clientname) query['recipient.name'] = { $regex: clientname, $options: 'i' }; // Apply client name filter
    if (startDate) query['createdAt'] = { $gte: startDate };
    if (endDate) query['createdAt'] = { $lte: endDate };
    // New filter: Payment Modality
    if (paymentModality) {
      query['conditions.modalityPayment'] = {
        $regex: new RegExp(`^${paymentModality}$`, 'i')
      };
    }
    if (minAmount || maxAmount) {
      // Nous allons utiliser une expression d'agrégation pour filtrer
      query.$expr = {};
      
      if (minAmount && maxAmount) {
        query.$expr.$and = [
          { $gte: [{ $sum: "$purshes.totalTTC" }, parseFloat(minAmount)] },
          { $lte: [{ $sum: "$purshes.totalTTC" }, parseFloat(maxAmount)] }
        ];
      } else if (minAmount) {
        query.$expr.$gte = [{ $sum: "$purshes.totalTTC" }, parseFloat(minAmount)];
      } else if (maxAmount) {
        query.$expr.$lte = [{ $sum: "$purshes.totalTTC" }, parseFloat(maxAmount)];
      }
    }
    // Add filtering by status if it's not 'tous'
    if (etat === 'Signés') {
      query['etat'] = 'Signé'; // Field name for signed status
    } else if (etat === 'Refusés') {
      query['etat'] = 'Refusé'; // Field name for refused status
    } else if (etat === 'Neutre') {
      query['etat'] = 'Neutre'; // Field name for Neutre status
    }

    // Pagination logic
    const devis = await DevisModel.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Total count for pagination
    const totalDevis = await DevisModel.countDocuments(query);

    return res.status(200).json({
      data: devis,
      totalPages: Math.ceil(totalDevis / limit),
      currentPage: parseInt(page),
      totalDevis
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server error" });
  }
};


const getDevisByFacilityId = async (req, res) => {
  try {
    const { facility } = req.params;
    const { etat, numDevis, clientname, startDate, endDate, paymentModality, minAmount, maxAmount } = req.query;

    const { page, limit } = req.query; // default page and limit if not provided

    // Validate the facility ID
    if (!mongoose.isValidObjectId(facility)) {
      return res.status(400).json({ message: "Invalid FACILITY id" });
    }

    // Initialize query object with facility filter
    let query = { facilityId: facility };
    if (numDevis) query.numeration = numDevis;
    if (clientname) query['recipient.name'] = { $regex: clientname, $options: 'i' }; // Apply client name filter
    if (startDate) query['createdAt'] = { $gte: startDate };
    if (endDate) query['createdAt'] = { $lte: endDate };
    // New filter: Payment Modality
    if (paymentModality) {
      query['conditions.modalityPayment'] = {
        $regex: new RegExp(`^${paymentModality}$`, 'i')
      };
    }
    if (minAmount || maxAmount) {
      // Nous allons utiliser une expression d'agrégation pour filtrer
      query.$expr = {};
      
      if (minAmount && maxAmount) {
        query.$expr.$and = [
          { $gte: [{ $sum: "$purshes.totalTTC" }, parseFloat(minAmount)] },
          { $lte: [{ $sum: "$purshes.totalTTC" }, parseFloat(maxAmount)] }
        ];
      } else if (minAmount) {
        query.$expr.$gte = [{ $sum: "$purshes.totalTTC" }, parseFloat(minAmount)];
      } else if (maxAmount) {
        query.$expr.$lte = [{ $sum: "$purshes.totalTTC" }, parseFloat(maxAmount)];
      }
    }
    // Add filtering by status if it's not 'tous'
    if (etat === 'Signés') {
      query['etat'] = 'Signé'; // Field name for signed status
    } else if (etat === 'Refusés') {
      query['etat'] = 'Refusé'; // Field name for refused status
    } else if (etat === 'Neutre') {
      query['etat'] = 'Neutre'; // Fetch both signed and refused
    }

    // Pagination logic
    const devis = await DevisModel.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Total count for pagination
    const totalDevis = await DevisModel.countDocuments(query);

    return res.status(200).json({
      data: devis,
      totalPages: Math.ceil(totalDevis / limit),
      currentPage: parseInt(page),
      totalDevis
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server error" });
  }
};



const getDevisByRecipientEmail = async (req, res) => {
  try {
    const email = req.query.email;

    const devis = await DevisModel.find({ "recipient.email": email });

    return res.status(200).json(devis);

  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: `` });
  }
};

module.exports = { getDevisById, getDevisByEnterpriseId, getDevisByRecipientEmail, getDevisByFacilityId };