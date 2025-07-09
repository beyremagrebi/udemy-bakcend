const PayementSharedSubject = require("../models/PayementSharedSubject")
const SharedSubject = require("../models/SharedSubject")

exports.createPayement = async (req, res) => {
  const { sharedSubjectId } = req.params;
  try {
    const user = req.user
    const sharedSubject = await SharedSubject.findById(sharedSubjectId)
    if (!sharedSubject) {
      return res.status(404).json({ message: "Shared Subject not found" })
    }
    const payementFind = await PayementSharedSubject.findOne({ studentId: user._id, sharedSubjectId });
    if (payementFind) {
      return res.status(400).json({ message: "You have already made a payment for this shared subject" })
    }
    const payement = await PayementSharedSubject.create({
      studentId: user._id,
      sharedSubjectId,
      payementType: req.body.payementType,
      rib: req.body.rib,
      files: req.body.files,
      scholarityConfigId: sharedSubject.scholarityConfigId
    })

    res.status(201).json(payement)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Internal Server Error" })
  }
}

exports.getPaymentsStudents = async (req, res) => {
  const { page = 1, limit = 10 } = req.pagination || {};
  const user = req.user;
  const { payementType, status, search, price } = req.query;

  try {
    if (user.role !== "student") {
      return res.status(400).json({ message: "You are not allowed to make this action" });
    }

    const query = { studentId: user._id };

    if (payementType) query.payementType = payementType;
    if (status) query.status = status;

    // Build filter for SharedSubject
    const sharedSubjectFilter = {};
    if (search) sharedSubjectFilter.name = { $regex: search, $options: "i" };
    if (price) sharedSubjectFilter.price = Number(price);

    if (Object.keys(sharedSubjectFilter).length > 0) {
      // Find matching sharedSubject IDs
      const sharedSubjects = await SharedSubject.find(sharedSubjectFilter).select("_id");
      const sharedSubjectIds = sharedSubjects.map(s => s._id);
      if (sharedSubjectIds.length === 0) {
        // No matching subjects => no payments
        return res.status(200).json({
          data: [],
          totalPages: 0,
          currentPage: page,
        });
      }
      query.sharedSubjectId = { $in: sharedSubjectIds };
    }

    const total = await PayementSharedSubject.countDocuments(query);

    const payments = await PayementSharedSubject.find(query)
      .populate("sharedSubjectId")
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      data: payments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.getPayementsInstructor = async (req, res) => {
  const { page = 1, limit = 10 } = req.pagination || {};
  const user = req.user;
  const { payementType, status, search, price } = req.query;

  try {
    if (user.role !== "instructor") {
      return res.status(400).json({ message: "You are not allowed to make this action" });
    }

    // Step 1: Find shared subjects that belong to this instructor
    const sharedSubjectFilter = { instructor: user._id };

    if (search) sharedSubjectFilter.name = { $regex: search, $options: "i" };
    if (price) sharedSubjectFilter.price = Number(price);

    const sharedSubjects = await SharedSubject.find(sharedSubjectFilter).select("_id");
    const sharedSubjectIds = sharedSubjects.map(subject => subject._id);

    if (sharedSubjectIds.length === 0) {
      return res.status(200).json({
        data: [],
        totalPages: 0,
        currentPage: page,
      });
    }

    // Step 2: Build query for payments tied to those sharedSubjectIds
    const paymentQuery = { sharedSubjectId: { $in: sharedSubjectIds } };

    if (payementType) paymentQuery.payementType = payementType;
    if (status) paymentQuery.status = status;

    const total = await PayementSharedSubject.countDocuments(paymentQuery);

    const payments = await PayementSharedSubject.find(paymentQuery)
      .populate("sharedSubjectId studentId")
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      data: payments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.getPayementsUtilisateur = async (req, res) => {
  const { page = 1, limit = 10 } = req.pagination || {};
  const { scholarityConfigId } = req.params;
  const { payementType, status, search, price } = req.query;

  try {
    // Build the base query filter
    const query = { scholarityConfigId };

    if (payementType) query.payementType = payementType;
    if (status) query.status = status;

    // Build SharedSubject filter for search and price
    let sharedSubjectFilter = {};
    if (search) {
      sharedSubjectFilter.name = { $regex: search, $options: "i" };
    }
    if (price) {
      sharedSubjectFilter.price = Number(price);
    }

    if (Object.keys(sharedSubjectFilter).length > 0) {
      // Find matching SharedSubject ids for filters
      const matchingSharedSubjects = await SharedSubject.find(sharedSubjectFilter).select("_id");
      const matchingIds = matchingSharedSubjects.map((s) => s._id);

      if (matchingIds.length === 0) {
        // No matching shared subjects => no payments
        return res.status(200).json({
          data: [],
          totalPages: 0,
          currentPage: page,
        });
      }
      query.sharedSubjectId = { $in: matchingIds };
    }

    // Count total docs for pagination
    const total = await PayementSharedSubject.countDocuments(query);

    // Query with filters + populate + pagination
    const payments = await PayementSharedSubject.find(query)
      .populate("sharedSubjectId studentId")
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      data: payments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Utilisateur payments error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.getDataForInstructor = async (req, res) => {
  const { page, limit } = req.pagination;
  const user = req.user;

  try {
    const allSharedSubjects = await SharedSubject.find({ instructor: user._id });

    // Collect sharedSubject data with their payements
    const sharedSubjectsWithPayements = await Promise.all(
      allSharedSubjects.map(async (sharedSubject) => {
        const payements = await PayementSharedSubject.find({ sharedSubjectId: sharedSubject._id });
        return { ...sharedSubject.toObject(), payements }; // Include payements without modifying the original schema
      })
    );

    const startIndex = (page - 1) * limit;
    const paginatedSharedSubjects = sharedSubjectsWithPayements.slice(startIndex, startIndex + limit);

    res.status(200).json({
      data: paginatedSharedSubjects,
      totalPages: Math.ceil(sharedSubjectsWithPayements.length / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.markPayementAsPaid = async (req, res) => {
  const { payementId } = req.params;
  try {
    const payement = await PayementSharedSubject.findById(payementId);
    if (!payement) {
      return res.status(404).json({ message: "Payement not found" });
    }
    payement.status = "paid";
    await payement.save();
    const sharedSubject = await SharedSubject.findById(payement.sharedSubjectId);
    if (sharedSubject) {
      sharedSubject.studentsPais.push(payement.studentId);
      await sharedSubject.save();
    }
    res.status(200).json(payement);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.deletePayment = async (req, res) => {
  const { id } = req.params;
  try {
    const payement = await PayementSharedSubject.findByIdAndDelete(id);
    if (!payement) {
      return res.status(404).json({ message: "Payement not found" });
    }
    res.status(200).json({ message: "Payement deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
