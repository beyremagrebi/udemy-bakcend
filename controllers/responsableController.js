const Responsable = require("../models/Responsable");
const mongoose = require("mongoose");
const User = require("../models/User");
const ErrorHandler = require("../utils/ErrorHandler");
const generatePasswordHashed = require("../utils/generatePassword");

exports.createResponsable = async (req, res, next) => {
  const { firstName, lastName, email, type, users: userIds } = req.body;

  // Validate the user IDs
  if (
    !Array.isArray(userIds) ||
    userIds.some((id) => !mongoose.isValidObjectId(id))
  ) {
    return next(new ErrorHandler("Invalid user IDs"));
  }

  try {
    // Check if the email already exists
    const existingResponsable = await Responsable.findOne({ email });
    if (existingResponsable) {
      return next(new ErrorHandler("Email is already in use", 401));
    }

    // Generate a hashed password
    const { hashedPassword, plainPassword } = await generatePasswordHashed(
      8,
      12
    );

    // Find the corresponding User documents
    const associatedUsers = await User.find({ _id: { $in: userIds } }).lean();

    // Create the Responsable document with the associated users and hashed password
    const responsable = await Responsable.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      type,
      users: associatedUsers,
    });

    // Update the User documents to reference the new Responsable
    await User.updateMany(
      { _id: { $in: userIds } },
      { responsable: responsable._id }
    );

    res.status(201).json({
      responsable,
      plainPassword, // Include the plain password in the response for reference
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

exports.getAllResponsable = async (req, res, next) => {
  try {
    const allResponsables = await Responsable.find({});
    res.status(200).json(allResponsables);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

exports.getOneResponsable = async (req, res, next) => {
  const { id } = req.params;
  try {
    const responsable = await Responsable.findById(id);
    responsable && res.status(200).json(responsable);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

exports.updateResponsable = async (req, res, next) => {
  const { id } = req.params;
  const { firstName, lastName, email, type, users: userIds } = req.body;

  // Validate the user IDs
  if (
    userIds &&
    (!Array.isArray(userIds) ||
      userIds.some((id) => !mongoose.isValidObjectId(id)))
  ) {
    return next(new ErrorHandler("Invalid user IDs"));
  }

  try {
    const existingResponsable = await Responsable.findOne({ email });
    if (existingResponsable && existingResponsable._id.toString() !== id) {
      return next(new ErrorHandler("Email is already in use", 401));
    }

    const associatedUsers = await User.find({ _id: { $in: userIds } }).lean();
    const associatedUserIds = associatedUsers.map((user) => user._id);

    // Update the Responsable document
    const updatedResponsable = await Responsable.findOneAndUpdate(
      { _id: id },
      {
        $set: {
          firstName,
          lastName,
          email,
          type,
          users: associatedUserIds,
        },
      },
      { new: true }
    );

    // Update the associated User documents
    if (userIds) {
      await User.updateMany(
        { responsable: id },
        { $unset: { responsable: "" } }
      );

      await User.updateMany(
        { _id: { $in: userIds } },
        { $set: { responsable: id } }
      );
    }

    res.status(201).json(updatedResponsable);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};
exports.deleteResponsable = async (req, res, next) => {
  const responsableId = req.params.id;

  try {
    // Find the Responsable document by ID
    const responsable = await Responsable.findById(responsableId);

    if (!responsable) {
      return next(new Error("Responsable not found"));
    }

    // Remove the Responsable document
    await responsable.deleteOne();

    // Update the associated User documents
    await User.updateMany(
      { responsable: responsableId },
      { $unset: { responsable: 1 } }
    );

    res.status(200).json({ message: "Responsable deleted successfully" });
  } catch (error) {
    return next(new Error(error.message));
  }
};
