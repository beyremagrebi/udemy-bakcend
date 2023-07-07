const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");

const User = require("../models/User.js");
const Token = require("../models/Token.js");
const UserRefreshToken = require("../models/UserRefreshToken.js");
const generateTokens = require("../utils/generateTokens.js");
const verifyRefreshToken = require("../utils/verifyRefreshToken.js");

const sendEmail = require("../utils/nodemailer.js");

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/login
const login = async (req, res, next) => {
  // https://dev.to/cyberwolves/jwt-authentication-with-access-tokens-refresh-tokens-in-node-js-5aa9

  const { email, password } = req.body;

  try {
    let existingUser = await User.findOne({ email: email });
    if (!existingUser) {
      // email does not exist in the database
      return res.status(401).json({
        message: "invalid credentials",
      });
    }

    // Verify password with bcrypt...
    if (!(await bcrypt.compare(password, existingUser["password"]))) {
      return res.status(401).json({
        message: "invalid credentials",
      });
    }

    if ((existingUser.firstLogin === 0) & (existingUser.etat === "enAttente")) {
      existingUser.etat = "active";
      existingUser.firstLogin = 1;

      await existingUser.save();
    } else if (
      existingUser.firstLogin > 0 &&
      existingUser.etat === "desactive"
    ) {
      return res.status(403).json({ message: "your account is disabled" });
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
    console.log(error.message);
    return res.status(500).json({
      error: true,
      message: "Internal Server Error",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------DELETE /api/logout
const logout = async (req, res, next) => {
  const refreshToken =
    req.headers["authorization"] && req.headers["authorization"].split(" ")[1];
  if (!refreshToken) {
    return res.status(401).json({
      message: "you are unauthenticated, please provide a refresh token",
    });
  }

  // check and delete the userRefreshToken

  try {
    if (!(await UserRefreshToken.findOne({ refreshToken }))) {
      return res.status(400).json({ message: "user already logged out" });
    }
    const userId = UserRefreshToken.userId;

    await UserRefreshToken.findOneAndDelete({ refreshToken });

    return res.status(200).json({ message: "logged out sucessfully" });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/refresh-token
const refreshAccessToken = (req, res, next) => {
  // get a new access token endpoint
  try {
    const refreshToken = req.headers["authorization"] && req.headers["authorization"].split(" ")[1];
    if (!refreshToken) {
      return res.status(401).json({
        message: "you are unauthenticated",
      });
    }

    verifyRefreshToken(refreshToken)
      .then(async ({ payload }) => {

        // we should response with a new access token that have the up to dated user information retrived from the database...
        const existingUser = await User.findById(payload._id, { password: false, __v: false });
        if (!existingUser) {
          // id does not exist in the database
          return res.status(401).json({
            message: "no user with the id provided in the refresh token",
          });
        }

        // user deactivated
        if (existingUser.etat === "desactive") {
          return res.status(400).json({
            message: "user deactivated"
          })
        }
        const newPayload = existingUser;
        const accessToken = jwt.sign(newPayload.toObject(), process.env.JWT_ACCESS_KEY, {
          expiresIn: (process.env.JWT_REFRESH_KEY_EXPIN || "15m"),
        });
        res.status(200).json({
          refreshToken,
          accessToken,
          message: "access token refreshed successfully",
        });
      })
      .catch((error) => {
        console.log(error);
        res.status(400).json({message: error.message});
      });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      error: true,
      message: "Internal Server Error",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------PATCH /api/reset-password-by-admin
const resetPassByAdmin = async (req, res, next) => {
  
  try {
    const userId = req.params["userId"];

    if(!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({message: `invalid user id ${userId}`});
    }

    const user = await User.findById(userId);
    if(!user) {
      return res.status(400).json({message: `invalid user id ${userId}`});
    }


    // todo authorization part (is this admin user with his role encoded in the jwt have the right to change the password of the user with the given id )
 

    // check if the value of req.body.newPassword is empty or his length < 8 chars...
    if (req.body["newPassword"] && req.body["newPassword"].length < 8) {
      return res.status(422).json({
        message:
          "the length of the new password is under the minimum required length",
      });
    }

    // the password changing part...
    user["password"] = await bcrypt.hash(req.body["newPassword"], 12);
    await user.save(); // save the new password changes
    res.status(200).json({ message: "password reset sucessfully." });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }

};

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password
const resetPasswordRequest = async (req, res, next) => {
  
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: "user with given email doesn't exist" });
    }

    let token = await Token.findOne({ userId: user["_id"] });

    if (!token) {
      token = await new Token({
        userId: user["_id"],
        token: crypto.randomBytes(32).toString("hex"),
      }).save();
    }

    const link = `${process.env.FRONT_BASE_URL}reset-password/${token["userId"]}/${token["token"]}`;
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
    });
    
    // send the password reset link
    await transporter.sendMail({
      from: process.env.EMAIL_ADDRESS,
      to: email,
      subject: "link to change your square account password ",
      html: `<h3> click to the link for reseting your password: <a href="${link}"> ${link} </a> </h3>`,
    });

    res.status(200).json({
      message: "password reset link sent to your email account",
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------------POST /api/reset-password/:userId/:token
const resetPasswordVerification = async (req, res, next) => {
  // reset user password verification
  try {
    // check the if the comming userId is valid as a MongoDB ObjectId
    if (!mongoose.isValidObjectId(req.params["userId"])) {
      console.log("invalid userId: ", req.params["userId"]);
      return res.status(400).json({ message: "invalid link" });
    }

    const user = await User.findById(req.params["userId"]);
    if (!user) {
      return res.status(400).json({ message: "invalid link" });
    }

    // check if the value of req.body.newPassword is empty...
    if (req.body["newPassword"] && req.body["newPassword"].length < 8) {
      return res.status(422).json({
        message:
          "the length of the new password is under the minimum required length",
      });
    }

    const token = await Token.findOne({
      userId: user["_id"],
      token: req.params["token"],
    });

    if (!token) {
      return res.status(400).json({ message: "link invalid or expired" });
    }

    // the password changing part...
    user["password"] = await bcrypt.hash(req.body["newPassword"], 12);
    await user.save(); // save the new password changes
    await Token.deleteOne({ _id: token["_id"] }); // delete the token document in the database
    res.status(200).json({ message: "password reset sucessfully." });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: "An error occured",
    });
  }
};

module.exports = {
  login,
  logout,
  resetPasswordRequest,
  resetPasswordVerification,
  refreshAccessToken,
  resetPassByAdmin
};
