const path = require('path');

const mongoose = require('mongoose');
const FactureModel = require('../../models/Facture');
const Inscription = require('../../models/Inscription');
const DevisModel = require('../../models/Devis')

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-id/:id?type=<inscription|facture>&resType=<pdf|json>
const getFactureById = async (req, res) => {
  try {
    const id = req.params.id;
    const type = req.query.type === 'inscription' ? 'insc' : 'facture';
    const resType = req.query.resType === 'pdf' ? 'pdf' : 'json';

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid facture id" });
    }

    let dbModel = type === 'insc' ? Inscription : FactureModel;
    //dbModel
    const facture = await dbModel.findById(id).populate("facilityId");
    if (!facture) {
      return res.status(400).json({ message: `there is no document with the given id ${id}` });
    }

    if (resType === 'json') {
      return res.status(200).json(facture);
    } else {
      // pdf
      const facturePdf = path.join(process.env.UPLOADS_FOLDER, `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ? "000000000000000000000000" : facture.enterpriseId}`, 'invoices', `${facture.numeration}.pdf`);
      return res.status(200).sendFile(facturePdf);
    }

  } catch (error) {
    console.log(error.message);
  }
};

const getFactureByIdMobile = async (req, res) => {
  try {
    const id = req.params.id;
    const type = req.query.type;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid facture ID" });
    }

    let dbModel;
    switch (type) {
      case 'inscription':
        dbModel = Inscription;
        break;
      case 'facture':
        dbModel = FactureModel;
        break;
      case 'devis':
        dbModel = DevisModel;
        break;
      default:
        return res.status(400).json({ message: "Invalid type parameter" });
    }

    const document = await dbModel.findById(id).populate("facilityId");

    if (!document) {
      return res.status(404).json({ message: `No document found with ID ${id}` });
    }

    // Generate PDF Path
    const documentPdf = path.join(
      `enterprise-${(req.user.role === "super-admin" || req.user.role === "commercial") ? "000000000000000000000000" : document.enterpriseId}`,
      'invoices',
      `${document.numeration}.pdf`
    );

    // Mobile-Friendly Response
    return res.status(200).json({
      status: true,
      message: "Document retrieved successfully",
      pdf_url: `${process.env.SERVER_URL?.replace(/\/?$/, '/')}${documentPdf}`
    });


  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};




const getFacturesByFacility = async (req, res) => {
  try {
    const { facility } = req.params;
    const { type } = req.query;

    const typeSet = new Set(['facture', 'pre-insc', 'insc']);

    // Validate the type query parameter
    if (!typeSet.has(type)) {
      return res.status(400).json({ message: `The type should be one of these values: ${Array.from(typeSet).join(', ')}` });
    }

    // Validate facility ID
    if (!mongoose.isValidObjectId(facility)) {
      return res.status(400).json({ message: "Invalid facility ID" });
    }

    let factures;

    // Query based on the type
    if (type === 'insc' || type === 'pre-insc') {
      factures = await Inscription.find({ facilityId: facility, type: type });
    } else {
      factures = await FactureModel.find({ facilityId: facility });
    }

    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

const getFacturesByFacilityPagination = async (req, res) => {
  try {
    const { facility } = req.params;
    const { type, typeValue, numfacture, clientname, startDate, endDate, paymentModality, minAmount, maxAmount } = req.query; // Capture type and typeValue from query params
    const { page, limit } = req.pagination;

    // Initialize variables
    let factures;
    let totalFactures;

    // Common filtering logic based on typeValue
    const getStatusFilter = (typeValue) => {
      if (typeValue === 'A payée') {
        return 'A payée'; // Filter for unpaid purchases
      } else if (typeValue === 'Payée') {
        return 'Payée'; // Filter for paid purchases
      } else if (typeValue === 'En cours') {
        return "En cours";
      }
      return null;
    };

    const statusFilter = getStatusFilter(typeValue); // Get the status filter if any
    let query = { facilityId: facility };
    if (numfacture) query.numeration = { $regex: numfacture, $options: 'i' }; // Apply numeration filter
    if (clientname) query['recipient.name'] = { $regex: clientname, $options: 'i' }; // Apply client name filter
    if (startDate) query.datePayment = { $gte: startDate }; // Apply start date filter
    if (endDate) query.datePayment = { $lte: endDate }; // Apply end date filter

    // New filter: Payment Modality
    if (paymentModality) {
      query['conditions.modalityPayment'] = {
        $regex: new RegExp(`^${paymentModality}$`, 'i')
      };
    }
    if (minAmount && maxAmount) {
      query['purshes.totalTTC'] = { $gte: parseFloat(minAmount), $lte: parseFloat(maxAmount) };
    } else if (minAmount) {
      query['purshes.totalTTC'] = { $gte: parseFloat(minAmount) };
    } else if (maxAmount) {
      query['purshes.totalTTC'] = { $lte: parseFloat(montantMax) };
    }
    // Check if type is 'insc' or 'pre-insc' and handle differently
    if (type === 'insc' || type === 'pre-insc') {
      // Build the query for Inscription
      query.type = type; // Add type to query for inscriptions
      if (statusFilter) {
        query['status'] = statusFilter; // Apply status filter
      }

      // Fetch from Inscription model with pagination and filtering
      factures = await Inscription.find(query)
        .skip((page - 1) * limit)
        .limit(limit);

      // Count total documents in Inscription model with the same query
      totalFactures = await Inscription.countDocuments(query);

    } else {
      // Build the query for FactureModel
      if (statusFilter) {
        query['status'] = statusFilter; // Apply status filter
      }

      // Fetch from FactureModel with pagination and filtering
      factures = await FactureModel.find(query)
        .skip((page - 1) * limit)
        .limit(limit);

      // Count total documents in FactureModel with the same query
      totalFactures = await FactureModel.countDocuments(query);
    }

    // Return paginated data
    return res.status(200).json({
      data: factures,
      totalPages: Math.ceil(totalFactures / limit),
      currentPage: page,
      totalFactures
    });

  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Server error" });
  }
};
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-enterprise-id/:id?type=<facture|insc|pre-insc>
const getFacturesByEnterpriseId = async (req, res) => {
  try {
    const id = req.params.id;
    const typeSet = new Set(['facture', 'pre-insc', 'insc']);
    const { type, typeValue, numfacture, clientname, startDate, endDate, paymentModality, minAmount, maxAmount } = req.query;
    const { page, limit } = req.pagination;

    let query = { enterpriseId: id };
    if (numfacture) query.numeration = { $regex: numfacture, $options: 'i' }; // Apply numeration filter
    if (clientname) query['recipient.name'] = { $regex: clientname, $options: 'i' }; // Apply client name filter
    if (startDate) query.datePayment = { $gte: startDate }; // Apply start date filter
    if (endDate) query.datePayment = { $lte: endDate }; // Apply end date filter
    
    // New filter: Payment Modality
    if (paymentModality) {
      query['conditions.modalityPayment'] = {
        $regex: new RegExp(`^${paymentModality}$`, 'i')
      };
    }
    if (minAmount && maxAmount) {
      query['purshes.totalTTC'] = { $gte: parseFloat(minAmount), $lte: parseFloat(maxAmount) };
    } else if (minAmount) {
      query['purshes.totalTTC'] = { $gte: parseFloat(minAmount) };
    } else if (maxAmount) {
      query['purshes.totalTTC'] = { $lte: parseFloat(montantMax) };
    }
    if (!typeSet.has(type)) {
      return res.status(400).json({ message: `The type should be one of these values: ${Array.from(typeSet).join(', ')}` });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid enterprise ID" });
    }

    // Helper function to get status filter based on typeValue
    const getStatusFilter = (typeValue) => {
      if (typeValue === 'A payée') {
        return 'A payée'; // Filter for unpaid purchases
      } else if (typeValue === 'Payée') {
        return 'Payée'; // Filter for paid purchases
      } else if (typeValue === 'En cours') {
        return "En cours";
      }
      return null;
    };


    const statusFilter = getStatusFilter(typeValue); // Get the status filter

    // Initialize query based on type

    if (statusFilter) {
      query['status'] = statusFilter; // Apply status filter if it exists
    }

    let factures, totalFactures;

    if (type === 'insc' || type === 'pre-insc') {
      query.type = type; // Add type to query for inscriptions

      // Fetch and paginate Inscription model
      factures = await Inscription.find(query)
        .skip((page - 1) * limit)
        .limit(limit);
      totalFactures = await Inscription.countDocuments(query); // Count total documents

    } else {
      // Fetch and paginate FactureModel
      factures = await FactureModel.find(query)
        .skip((page - 1) * limit)
        .limit(limit);
      totalFactures = await FactureModel.countDocuments(query); // Count total documents
    }

    // Return paginated response
    return res.status(200).json({
      data: factures,
      totalPages: Math.ceil(totalFactures / limit),
      currentPage: page,
      totalFactures
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server error" });
  }
};
// ------------------------------------------------------------------------------------------------------------------------------GET /api/get-factures-by-recipient-email?type=<facture|insc>&email=exemple@gmail.com
const getFacturesByRecipientEmail = async (req, res) => {
  try {
    const typeSet = new Set(['facture', 'insc']);
    const type = req.query.type;
    const email = req.query.email

    if (!typeSet.has(type)) {
      return res.status(400).json({ message: `the type should be one of those values ${Array.from(typeSet).join(', ')}` });
    }

    let factures;
    if (type === 'insc') {
      factures = await Inscription.find({ "recipient.email": email });
    } else {
      factures = await FactureModel.find({ "recipient.email": email });
    }
    return res.status(200).json(factures);

  } catch (error) {
    console.log(error.message);
  }
};

module.exports = { getFactureById, getFacturesByFacilityPagination, getFacturesByEnterpriseId, getFactureByIdMobile, getFacturesByRecipientEmail, getFacturesByFacility };
