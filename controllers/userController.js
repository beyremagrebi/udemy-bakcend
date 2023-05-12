const User = require("../models/User.js");

const Enterprise = require("../models/Enterprise.js");
const catchAsyncError = require("../middlewares/catchAsyncError.js");
const ErrorHandler = require("../utils/ErrorHandler.js");

let responseSent = false;

const addUser = async (req, res, next) => {
  let route = req.route.path;

  const {
    firstName,
    lastName,
    email,
    phoneNumber,
    address,
    imageUrl,
    stateZip,
    enterprise,
    siteWeb,
    datePaiement,
    dateProchainPaiment,
    montant,
    referenceFacture,
    matriculeFiscal,
    etat,
  } = req.body;

  try {
    const isEmailExist = await User.findOne({ email: email });
    if (isEmailExist) {
      return next(new ErrorHandler("the email is already used", 400));
    }

    const entrepriseExists = await Enterprise.findById(enterprise);
    if (!entrepriseExists) {
      return next(
        new ErrorHandler("The specified enterprise does not exist", 404)
      );
    }

    let role = "";
    switch (route) {
      case "/add-entreprise-admin":
        role = "entreprise";
        break;
      case "/add-admin":
        role = "admin";
        break;
      case "/add-editor":
        role = "editor";
        break;
      case "/add-viewer":
        role = "viewer";
        break;
      case "/add-formateur":
        role = "formateur";
        break;
      case "/add-student":
        role = "student";
        break;
      default:
        break;
    }

    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let password = "";
    for (let i = 0; i < 8; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      password += chars.charAt(randomIndex);
    }

    const newUser = new User({
      firstName,
      lastName,
      email,
      phoneNumber,
      address,
      imageUrl,
      password,
      stateZip,
      enterprise: entrepriseExists,
      role,
      siteWeb,
      datePaiement,
      dateProchainPaiment,
      montant,
      referenceFacture,
      matriculeFiscal,
      etat,
    });

    const savedUser = await newUser.save();
    const userId = savedUser._id;

    const updatedEnterprise = await Enterprise.findByIdAndUpdate(
      entrepriseExists,
      { $push: { users: userId } },
      { new: true }
    );

    res.status(201).json(savedUser);
    responseSent = true;
  } catch (error) {
    // console.log(error.message);
    return next(new ErrorHandler(error.message, 500));
  }
};
// get all users

const getAllUsers = catchAsyncError(async (req, res, next) => {
  const enterpriseId = req.params.enterpriseId;
  try {
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) {
      return res.status(404).json({
        success: false,
        message: "Enterprise not found",
      });
    }

    const users = await User.find({ enterprise: enterpriseId }).populate(
      "enterprise"
    );

    res.status(200).json(users);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// ------------------------------------------find user with populate and without--------------------------------------------------------------------
// get user by id

const getOneUser = catchAsyncError(async (req, res, next) => {
  const id = req.params.id;
  try {
    const user = await User.findById(id);
    res.status(200).json(user);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// get single user by ID
// const getUserById = catchAsyncError(async (req, res, next) => {
//   const userId = req.params.userId;
//   try {
//     const user = await User.findById(userId).populate("enterprise");
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     res.status(200).json(user);
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       error: error.message,
//     });
//   }
// });
// -------------------------------------------------find user with populate and without-------------------------------------------------------------

// get user by role

const getUserByRole = catchAsyncError(async (req, res, next) => {
  const enterpriseId = req.params.enterpriseId;
  const role = new RegExp(req.query.role, "i");
  try {
    const enterprise = await Enterprise.findById(enterpriseId).populate(
      "users"
    );
    const data = enterprise.users.filter((user) => {
      if (!user.role) {
        return false;
      }
      return role.test(user.role);
    });
    res.status(200).json(data);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// get users by pagination

const getUsers = catchAsyncError(async (req, res, next) => {
  const page = parseInt(req.query.page);
  const size = parseInt(req.query.size);
  console.log("page number", page);
  console.log("page size ", size);
  const enterpriseId = req.params.id; // the ID of the enterprise
  console.log(enterpriseId);
  try {
    if (size === 0) {
      res.status(200).json([]);
    }
    const users = await User.find({ enterprise: enterpriseId })
      .skip(page * size)
      .limit(size);
    // populate the enterprise field for each user

    res.status(200).json(users);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// update user

const updateUser = catchAsyncError(async (req, res, next) => {
  const { enterpriseId, userId } = req.params;
  const updates = req.body;
  try {
    // Find the enterprise by ID
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }

    // Find the user by ID and enterprise reference
    const user = await User.findOne({ _id: userId, enterprise: enterpriseId });
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found in this enterprise" });
    }

    // Update the user with the specified changes
    Object.keys(updates).forEach((key) => (user[key] = updates[key]));
    await user.save();

    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// delete user

const deleteUser = catchAsyncError(async (req, res, next) => {
  const userId = req.params.userId;
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const enterprise = await Enterprise.findById(req.params.enterpriseId);
    if (!enterprise) {
      return res.status(404).json({
        success: false,
        message: "Enterprise not found",
      });
    }

    if (enterprise._id.toString() !== user.enterprise.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action",
      });
    }

    await user.deleteOne();
    await Enterprise.findByIdAndUpdate(
      req.params.enterpriseId,
      { $pull: { users: user._id } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

module.exports = {
  addUser,
  getAllUsers,
  getOneUser,
  getUserByRole,
  getUsers,
  updateUser,
  deleteUser,
};
