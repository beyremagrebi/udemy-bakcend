const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User.js");
const Enterprise = require("../models/Enterprise.js");
const Token = require("../models/Token.js");
const UserRefreshToken = require("../models/UserRefreshToken.js");
const generateTokens = require("../../utils/generateTokens.js");
const verifyRefreshToken = require("../../utils/verifyRefreshToken.js");
const { sendMailToGolangServer } = require("../../utils/email-sender.js");
const { passwordRegEx } = require("../../utils/regular-expressions.js");
const Facility = require("../models/Facility.js");
const Licence = require("../models/Licence.js");
const { v4: uuidv4 } = require("uuid");
const Rules = require("../models/Rules.js");
const { checkOverduePayments } = require("./invoices/checkpayment.js");
const { sendNotif } = require("./notifController.js");


const checkUserForTheFacilities = async (req, res) => {
  const { email, password, type } = req.body;
  try {
    const users = await User.find({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } });
    if (!users.length === 0) return res.status(401).json({
      message: "les informations d'identification invalides"
    });
    let isValidPassword = false;
    let userFind = {};
    if (type !== "forget") {
      for (const user of users) {
        const isValid = await bcrypt.compare(password, user["password"]);
        if (isValid) {
          isValidPassword = true;
          userFind = user;
          continue;
        }
      }
    }
    if (!isValidPassword && type !== "forget") {
      return res.status(401).json({
        message: "les informations d'identification invalides",
      });
    }

    const facilities = await Facility.find().populate("users");
    const filteredFacilities = facilities.filter((facility) => {
      return facility.users.some((use) => use.email.toLowerCase() === email.toLowerCase());
    });
    res.status(200).json({
      facilities: filteredFacilities, user: userFind
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Error fetching facilities', error });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/login
const login = async (req, res) => {
  const { email, password, sessionId, facilityId } = req.body;
  let existingUser = await User.findOne({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } }, {
    barcode: false,
    __v: false,
    occupation: false,
    zipCode: false,
    comment: false,
    siteWeb: false,
    passeport: false,
    rib: false,
    createdAt: false,
    updatedAt: false,
    secondaryPhoneNumber: false,
    address: false,
    country: false,
    city: false,
    bank: false,
    cin: false,
    phoneNumber: false,
    cnssNumber: false,
    files: false,
    sessions: false,
    events: false,
    avaibility: false,
    birthday: false,
    type: false
  }).populate({
    path: 'responsableFor',
    select: '_id firstName lastName parcour classe'
  })
    .populate('rule');
  const users = await User.find({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } });

  if (facilityId !== null && facilityId !== undefined && facilityId !== "") {
    const facility = await Facility.findById(facilityId).populate("users");
    if (!facility) return res.status(404).json({ message: "Facility not found" });
    existingUser = facility.users.find(user => user.email === email);
    if (!existingUser) return res.status(404).json({ message: "User not found in this facility" });
  }
  if (!existingUser) {
    // email does not exist in the database
    return res.status(400).json({
      message: "les informations d'identification invalides",
    });
  }
  const userRefreshToken = await UserRefreshToken.findOne({ userId: existingUser['_id'] });

  if (
    process.env.ENABLE_UNIQUE_SESSION === "true" &&
    existingUser.firstLogin > 0 &&
    userRefreshToken &&
    sessionId !== existingUser.sessionId &&
    !(existingUser.role === "company-admin" || existingUser.role === "utilisateur" || existingUser.role === "admin")) {
    return res.status(400).json({ message: "Utilisateur déjà connecté" })
  }



  if (
    process.env.ENABLE_UNIQUE_SESSION === "true" &&
    existingUser.firstLogin > 0 &&
    userRefreshToken && !(existingUser.role === "company-admin" || existingUser.role === "utilisateur" || existingUser.role === "admin")
  ) {
    return res.status(400).json({ message: "Utilisateur déjà connecté" })
  }

  // guard: the user stat (active or not)
  if (existingUser.etat === "desactive") {
    return res.status(400).json({
      message: "votre compte est désactivé",
    });
  }
  if (users.length > 1) {
    let isValidPassword = false;
    for (const user of users) {
      const isValid = await bcrypt.compare(password, user["password"]);
      if (isValid) {
        isValidPassword = true;
        continue;
      }
    }
    if (!isValidPassword) {
      return res.status(400).json({
        message: "les informations d'identification invalides",
      });
    }
  } else {
    // verify password with bcrypt...
    if (!(await bcrypt.compare(password, existingUser["password"]))) {
      return res.status(400).json({
        message: "les informations d'identification invalides",
      });
    }

  }
  if (
    process.env.ENABLE_UNIQUE_SESSION === "true" &&
    existingUser.firstLogin > 0 &&
    !sessionId &&
    !(existingUser.role === "company-admin" || existingUser.role === "utilisateur" || existingUser.role === "admin")
  ) {
    return res.status(400).json({ message: "You need to Open from the same web browser" })
  }
  if (
    process.env.ENABLE_UNIQUE_SESSION === "true" &&
    existingUser.firstLogin > 0 &&
    sessionId !== existingUser.sessionId &&
    !(existingUser.role === "company-admin" || existingUser.role === "utilisateur" || existingUser.role === "admin")
  ) {
    return res.status(400).json({ message: "You need to Open from the same web browser" })
  }
  if (existingUser.firstLogin === 0) {
    existingUser.sessionId = uuidv4();
    await existingUser.save();
  }

  if (
    process.env.ENABLE_UNIQUE_SESSION === "true" &&
    existingUser.firstLogin > 0 &&
    !sessionId &&
    !(existingUser.role === "company-admin" || existingUser.role === "utilisateur" || existingUser.role === "admin")
  ) {
    return res.status(400).json({ message: "You need to Open from the same web browser" })
  }
  if (
    process.env.ENABLE_UNIQUE_SESSION === "true" &&
    existingUser.firstLogin > 0 &&
    sessionId !== existingUser.sessionId &&
    !(existingUser.role === "company-admin" || existingUser.role === "utilisateur" || existingUser.role === "admin")
  ) {
    return res.status(400).json({ message: "You need to Open from the same web browser" })
  }
  if (existingUser.firstLogin === 0) {
    existingUser.sessionId = uuidv4();
    await existingUser.save();
  }


  if (existingUser.firstLogin === 0 && existingUser.etat === "active") {
    existingUser.firstLogin = 1;
    await existingUser.save();
  }
  if (existingUser.firstLogin === 0 && existingUser.etat === "enAttente") {
    existingUser.etat = "active";
    existingUser.firstLogin = 1;

    await existingUser.save();
  } else if (
    existingUser.firstLogin > 0 &&
    existingUser.etat === "desactive"
  ) {
    return res.status(403).json({ message: "votre compte est désactivé" });
  }

  if (existingUser.role === "student" || existingUser.role === "responsable") {
    const response = await checkOverduePayments();
    if (!response.success && response.overduePurchases.length > 0) {
      const overdueUser = response.overduePurchases.find(tranche => tranche.email === existingUser.email);

      if (overdueUser) {
        existingUser.etat = "desactive";
        await existingUser.save();

        if (existingUser.role === "responsable") {
          existingUser._doc.purchases = response.overduePurchases;
          const students = await Promise.all(...existingUser.responsableFor.map(std => User.findById(std?._id)));
          for (const student of students) {
            student.etat = "desactive";
            await student.save();
          }
        }

        return res.status(400).json({ message: "Merci de contacter l'administration pour régulariser votre paiement.Votre compte est désactivé en raison du non-paiement de votre inscription." });
      }


    } else if (response.success && response.successPurchases.length > 0) {
      const overdueUser = response.successPurchases.find(tranche => tranche.email === existingUser.email);

      if (overdueUser) {
        existingUser._doc.purchases = response.successPurchases;
      }
    }
  }

  if (existingUser.role === "utilisateur") {
    const rule = await Rules.findOne({ user: existingUser._id });
    existingUser._doc.rule = rule;
  }
  if (facilityId !== null && facilityId !== undefined && facilityId !== "") {
    const facility = await Facility.findById(facilityId);
    if (!facility) return res.status(404).json({ message: "Facility not found" });
    existingUser.facility = facility._id;
    await existingUser.save();
  }
  const facilityInfo = await Facility.findById(existingUser.facility, {
    name: true,
    type: true,
    enterpriseId: true,
    scholarityConfigId: true,
  });
  existingUser._doc.facilityInfo = facilityInfo;
  const enterpriseInfo = existingUser.role !== "commercial" || existingUser.role !== "super-admin" &&
    (await Enterprise.findById(existingUser.enterprise || (facilityInfo && facilityInfo.enterpriseId),
      { name: true, logoUrl: true, type: true, invoicesConfigId: true }
    ));


  existingUser._doc.enterpriseInfo = enterpriseInfo;

  //find the user.ownedFacilities and add it to the user object
  const ownedFacilities = await Facility.find(
    { _id: { $in: existingUser.ownedFacilities } },
    { name: true, type: true, scholarityConfigId: true }
  );
  existingUser._doc.ownedFacilities = ownedFacilities;
  if (
    existingUser.role === "company-admin" ||
    existingUser.role === "admin" ||
    existingUser.role === "utilisateur" ||
    existingUser.role === "utilisateur"
  ) {
    const licenceInfo = await Licence.findOne({
      enterpriseId: existingUser.enterprise,
    }).select('-history -createdAt -updatedAt');
    existingUser._doc.licenceInfo = licenceInfo;
  }
  const { accessToken, refreshToken } = await generateTokens(existingUser);

  res.status(200).json({
    accessToken,
    refreshToken,
    message: "user logged in successfully",
    isFirstLogin: !existingUser.accessToken,
    etat: existingUser.etat,
  });
};

const customLoginForUsersWithSameEmail = async (req, res) => {
  const { facilityId, user } = req.body;
  try {
    const facility = await Facility.findById(facilityId).populate("users");
    if (!facility) return res.status(404).json({ message: "Facility not found" });


    const userExist = await User.findById(user._id);
    if (!userExist) return res.status(404).json({ message: "user not found" });
    const userRefreshToken = await UserRefreshToken.findOne({ userId: userExist['_id'] });
    if (!userRefreshToken) return res.status(400).json({ message: "You need to Open from the web browser" });
    if (userExist.etat === "desactive") return res.status(400).json({ message: "user desactivated" });
    const facilityInfo = await Facility.findById(userExist.facility, { name: true, type: true, enterpriseId: true, scholarityConfigId: true });
    userExist._doc.facilityInfo = facilityInfo;
    const enterpriseInfo = existingUser.role !== "commercial" || existingUser.role !== "super-admin" &&
      (await Enterprise.findById(existingUser.enterprise || (facilityInfo && facilityInfo.enterpriseId),
        { name: true, logoUrl: true, type: true, invoicesConfigId: true }
      ));
    userExist._doc.enterpriseInfo = enterpriseInfo;

    if (
      existingUser.role === "company-admin" ||
      existingUser.role === "admin" ||
      existingUser.role === "utilisateur" ||
      existingUser.role === "utilisateur"
    ) {
      const licenceInfo = await Licence.findOne({
        enterpriseId: existingUser.enterprise,
      });
      existingUser._doc.licenceInfo = licenceInfo;
    }
    const { accessToken, refreshToken } = await generateTokens(existingUser);
    res.status(200).json({
      accessToken,
      refreshToken,
      message: "user logged in successfully",
      isFirstLogin: !existingUser.accessToken,
      etat: existingUser.etat,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error logging in user", error });
  }
}

const loginDesktopApp = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } });
    if (!existingUser) {
      return res.status(401).json({
        message: "les informations d'identification invalides",
      });
    }
    const userRefreshToken = await UserRefreshToken.findOne({ userId: existingUser['_id'] });
    if (!userRefreshToken) {
      return res.status(400).json({ message: "You need to Open from the web browser" })
    }
    // guard: the user stat (active or not)
    if (existingUser.etat === "desactive") {
      return res.status(400).json({
        message: "votre compte est désactivé",
      });
    }

    const facilityInfo = await Facility.findById(existingUser.facility, {
      name: true,
      type: true,
      enterpriseId: true,
      scholarityConfigId: true,
    });
    existingUser._doc.facilityInfo = facilityInfo;
    const enterpriseInfo = existingUser.role !== "commercial" || existingUser.role !== "super-admin" &&
      (await Enterprise.findById(existingUser.enterprise || (facilityInfo && facilityInfo.enterpriseId),
        { name: true, logoUrl: true, type: true, invoicesConfigId: true }
      ));


    existingUser._doc.enterpriseInfo = enterpriseInfo;

    //find the user.ownedFacilities and add it to the user object
    const ownedFacilities = await Facility.find(
      { _id: { $in: existingUser.ownedFacilities } },
      { name: true, type: true, scholarityConfigId: true }
    );
    existingUser._doc.ownedFacilities = ownedFacilities;
    if (
      existingUser.role === "company-admin" ||
      existingUser.role === "admin" ||
      existingUser.role === "utilisateur" ||
      existingUser.role === "utilisateur"
    ) {
      const licenceInfo = await Licence.findOne({
        enterpriseId: existingUser.enterprise,
      });
      existingUser._doc.licenceInfo = licenceInfo;
    }
    const { accessToken, refreshToken } = await generateTokens(existingUser);
    res.status(200).json({
      accessToken,
      refreshToken,
      message: "user logged in successfully",
      isFirstLogin: !existingUser.accessToken,
      etat: existingUser.etat,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
}

//------------------------------------------------------------------------------------------------------------------------------------------DELETE /api/logout
const logout = async (req, res) => {
  const refreshToken =
    req.headers["authorization"] && req.headers["authorization"].split(" ")[1];
  if (!refreshToken) {
    return res.status(401).json({
      message: "you are unauthenticated, please provide a refresh token",
    });
  }
  // check and delete the userRefreshToken

  try {
    const tokenDecoded = jwt.decode(refreshToken);
    const tokenId = tokenDecoded._id;
    if (!(await UserRefreshToken.findOne({ userId: tokenId }))) {
      return res.status(400).json({ message: "user already logged out" });
    }

    await UserRefreshToken.findOneAndDelete({ userId: tokenId });

    return res.status(200).json({ message: "logged out sucessfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/refresh-token
const refreshAccessToken = (req, res) => {
  // get a new access token endpoint
  try {
    const refreshToken = req.body.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({
        message: "you are unauthenticated",
      });
    }

    verifyRefreshToken(refreshToken)
      .then(async ({ payload }) => {
        // we should response with a new access token that have the up to dated user information retrived from the database...
        const existingUser = await User.findById(payload._id, {
          password: false,
          barcode: false,
          __v: false,
          occupation: false,
          zipCode: false,
          comment: false,
          siteWeb: false,
          passeport: false,
          rib: false,
          createdAt: false,
          updatedAt: false,
          secondaryPhoneNumber: false,
          address: false,
          country: false,
          city: false,
          bank: false,
          cnssNumber: false,
          bank: false,
          cin: false,
          phoneNumber: false,
          cnssNumber: false,
          files: false,
          sessions: false,
          events: false,
          avaibility: false,
          birthday: false,
          type: false
        }).populate({
          path: 'responsableFor',
          select: 'id firstName lastName parcour classe'
        })
          .populate('rule');
        if (!existingUser) {
          // id does not exist in the database
          return res.status(401).json({
            message: "no user with the id provided in the refresh token",
          });
        }

        // guard: user deactivated
        if (existingUser.etat === "desactive") {
          return res.status(400).json({
            message: "user deactivated",
          });
        }
        if (existingUser.role === "super-admin" || existingUser.role === "commercial") {
          const newPayload = { ...existingUser.toObject() };
          const accessToken = jwt.sign(newPayload, process.env.JWT_ACCESS_KEY, {
            expiresIn: (process.env.JWT_REFRESH_KEY_EXPIN || "15m"),
          })
          return res.status(200).json({
            refreshToken,
            accessToken,
            message: "access token refreshed successfully",
          })
        }
        if (existingUser.role === "student" || existingUser.role === "responsable") {
          const response = await checkOverduePayments();
          if (!response.success && response.overduePurchases.length > 0) {
            const overdueUser = response.overduePurchases.find(tranche => tranche.email === existingUser.email);
            if (overdueUser) {
              existingUser.etat = "desactive";
              await existingUser.save();

              existingUser._doc.purchases = response.overduePurchases;
              if (existingUser.role === "responsable") {
                const students = await Promise.all(existingUser.responsableFor.map(std => User.findById(std?._id)));
                for (const student of students) {
                  student.etat = "desactive";
                  await student.save();
                }
              }

              return res.status(400).json({ message: "Merci de contacter l'administration pour régulariser votre paiement." });
            }


          } else if (response.success && response.successPurchases.length > 0) {
            const overdueUser = response.successPurchases.find(tranche => tranche.email === existingUser.email);
            if (overdueUser) {
              existingUser._doc.purchases = response.successPurchases;
            }
          }
        }


        if (existingUser.role === "utilisateur") {
          const rule = await Rules.findOne({ user: existingUser._id });
          existingUser._doc.rule = rule;
        }
        const facilityInfo = await Facility.findById(existingUser.facility, {
          name: true,
          type: true,
          enterpriseId: true,
          scholarityConfigId: true,
        });
        existingUser._doc.facilityInfo = facilityInfo;
        const enterpriseInfo = await Enterprise.findById(
          existingUser.enterprise || facilityInfo.enterpriseId,
          { name: true, logoUrl: true, type: true, invoicesConfigId: true }
        );
        //find the user.ownedFacilities and add it to the user object
        const ownedFacilities = await Facility.find(
          { _id: { $in: existingUser.ownedFacilities } },
          { name: true, type: true, scholarityConfigId: true }
        );
        existingUser._doc.ownedFacilities = ownedFacilities;
        if (
          existingUser.role === "company-admin" ||
          existingUser.role === "admin" ||
          existingUser.role === "utilisateur" ||
          existingUser.role === "utilisateur"
        ) {
          const licence = await Licence.findOne({ enterpriseId: existingUser.enterprise })
            .select('-history -createdAt -updatedAt');
          existingUser._doc.licenceInfo = licence;
        }

        const newPayload = {
          ...existingUser.toObject(),
          enterpriseInfo,
          facilityInfo,
          ownedFacilities,
        };
        const accessToken = jwt.sign(newPayload, process.env.JWT_ACCESS_KEY, {
          expiresIn: process.env.JWT_REFRESH_KEY_EXPIN || "10000m",
        });
        res.status(200).json({
          refreshToken,
          accessToken,
          message: "access token refreshed successfully",
        });
      })
      .catch((error) => {
        console.log(error)
        res.status(400).json({ message: error.message });
      });
  } catch (error) {
    return res.status(500).json({
      error: true,
      message: "Erreur interne du serveur",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------PATCH /api/reset-password-by-admin
const resetPassByAdmin = async (req, res) => {
  try {
    // TODO: authorization part (is this admin user with his role encoded in the jwt have the right to change the password of the user with the given id ? )
    // guad implementation...

    const userId = req.params["userId"];

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: `invalid user id ${userId}` });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: `invalid user id ${userId}` });
    }

    // guard: the new password validity check
    if (!passwordRegEx.test(req.body.newPassword)) {
      return res
        .status(422)
        .json({
          message: `the new password format: ${req.body.newPassword} is invalid`,
        });
    }

    // the password changing part...
    user.password = await bcrypt.hash(req.body.newPassword, 12);
    await user.save();
    res.status(200).json({ message: "password reset sucessfully." });
  } catch (error) {
    res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password
const resetPasswordRequest = async (req, res) => {
  try {
    const { email, facilityId } = req.body;
    let user = await User.findOne({ email: { $regex: new RegExp('^' + email.toLowerCase() + '$', 'i') } });
    if (facilityId !== null && facilityId !== undefined && facilityId !== "") {
      const facility = await Facility.findById(facilityId).populate("users");
      if (!facility) return res.status(404).json({ message: "Facility not found" });
      user = facility.users.find(user => user.email === email);
      if (!user) return res.status(404).json({ message: "User not found in this facility" });
    }
    if (!user) {
      return res
        .status(400)
        .json({ message: "l'utilisateur avec l'e-mail donné n'existe pas" });
    }

    let token = await Token.findOne({ userId: user["_id"] });

    if (!token) {
      token = await new Token({
        userId: user._id,
        token: crypto.randomBytes(32).toString("hex"),
      }).save();
    }

    // email sending...
    const link = `${process.env.FRONT_BASE_URL}reset-password/${token.userId}/${token.token}`;
    await sendMailToGolangServer({
      to: user.email,
      subject: "link to change your studiffy account password",
      user,
      url: link,
      mailType: "forget-password",
    })
    // const emailConfigs = {
    //   service: "Gmail",
    //   user: process.env.EMAIL_ADDRESS,
    //   pass: process.env.EMAIL_PASS,
    //   from: process.env.EMAIL_ADDRESS,
    //   to: email,
    //   subject: "link to change your square account password",
    //   html: `<h3> flow this link for reseting your password: <a href="${link}"> ${link} </a> </h3>`,
    // };
    // await sendEmail(emailConfigs);
    res.status(200).json({
      message: "password reset link sent to your email account",
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur interne du serveur",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password/:userId/:token

const resetPasswordVerification = async (req, res) => {
  // reset user password verification
  try {
    // check if the comming userId is valid as a MongoDB ObjectId
    if (!mongoose.isValidObjectId(req.params["userId"])) {
      return res.status(400).json({ message: "lien invalide" });
    }

    const user = await User.findById(req.params.userId);

    // guard: no user found with the provided user id
    if (!user) {
      return res.status(400).json({ message: "lien invalide" });
    }

    // guard: the new password validity check
    if (!passwordRegEx.test(req.body.newPassword)) {
      return res
        .status(422)
        .json({
          message: `le nouveau format de mot de passe: ${req.body.newPassword}  n'est pas valide`,
        });
    }

    const token = await Token.findOne({
      userId: user._id,
      token: req.params.token,
    });

    if (!token) {
      return res.status(400).json({ message: "lien invalide ou expiré" });
    }

    // the password changing part...
    user.password = await bcrypt.hash(req.body.newPassword, 12);
    await user.save(); // save the new password changes
    await token.deleteOne(); // delete the token document in the database
    res.status(200).json({ message: "password reset sucessfully." });
  } catch (error) {
    res.status(500).json({
      message: "An error occured",
    });
  }
};

const checkIsFirstLogin = async (req, res) => {
  const { email } = req.body;

  try {
    let existingUser = await User.findOne({ email: email });

    if (existingUser) {
      return res.status(200).json({
        userExist: true,
        isFristLogin: existingUser.firstLogin === 0,
        hasPassword:
          existingUser.password !== "" && existingUser.password !== null,
      });
    } else {
      return res.status(200).json({ userExist: false, isFristLogin: false, hasPassword: false });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: true,
      message: "Erreur interne du serveur",
    });
  }
};

const sendSignInVerification = async (req, res) => {
  const { email } = req.body
  const { fcm } = req.query;

  try {
    // Lookup user by EMAIL
    const user = await User.findOne({ email })

    if (!user) return res.status(400).json({ message: "User not found" })

    let otp = generateRandomNumber(10000, 99999)
    // // Configure email options
    // const emailOptions = {
    //   service: "Gmail",
    //   user: process.env.EMAIL_ADDRESS,
    //   pass: process.env.EMAIL_PASS,
    //   from: process.env.EMAIL_ADDRESS,
    //   to: user.email,
    //   subject: "Account verification",
    //   html: `
    //     <html lang="en">
    //       <body>
    //         <p>Your verification code is : ${otp}</p>
    //       </body>
    //     </html>`,
    // };
    //
    // await sendEmail(emailOptions);

    // await sendNotif('verfication otp',otp.toString(),process.env.STUDIFFY_CHANNEL_ID,fcm,'');

    return res.status(200).json({
      data: { otp, email },
      message: "Email sent successfully",
    })
  } catch (error) {
    console.log(error)
    return res.status(500).json({
      error: true,
      message: "Erreur interne du serveur",
    })
  }
}

const setPasswordAndLogin = async (req, res) => {
  const { email, password } = req.body

  try {
    // Lookup user by EMAIL
    const user = await User.findOne({ email })

    if (!user) return res.status(400).json({ message: "User not found" })

    if (user.password === "" || user.password === null) {
      user.password = await bcrypt.hash(password, 12)
      await user.save()
    }

    const { accessToken, refreshToken } = await generateTokens(user)

    res.status(200).json({
      accessToken,
      refreshToken,
      message: "Password created successfully",
    })
  } catch (error) {
    console.log(error)
    return res.status(500).json({
      error: true,
      message: "Erreur interne du serveur",
    })
  }
}

function generateRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min)
}

module.exports = {
  login,
  logout,
  resetPasswordRequest,
  resetPasswordVerification,
  refreshAccessToken,
  resetPassByAdmin,
  checkIsFirstLogin,
  sendSignInVerification,
  setPasswordAndLogin,
  loginDesktopApp,
  checkUserForTheFacilities,
  customLoginForUsersWithSameEmail
};
