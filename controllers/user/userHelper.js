const User = require("../../models/User");
const { sendEmail } = require("../../utils/email-sender");
const jwt = require("jsonwebtoken");

exports.createChangePasswordLink = async(userId) =>{
    try {
        const user =await User.findById(userId);
        if(!user){
            throw new Error("User not found");
        }
        const activation = activationToken(user.email,user._id);
        const url = `${process.env.FRONT_BASE_URL}set-password?token=${activation}`;
        try {
            const emailConfigs =  {
                service: "Gmail",
                user: process.env.EMAIL_ADDRESS,
                pass: process.env.EMAIL_PASS,
                from: process.env.EMAIL_ADDRESS,
                to: user.email,
                subject: "Change Password",
                html: `<html>
                <body>
                  <p>Click <a href="${url}">here</a> to change your password</p>
                </body>
              </html>`
            }
            await sendEmail(emailConfigs);
        } catch (error) {
            throw new Error(error)
        }
    } catch (error) {
        throw new Error(error)
        
    }
}

const activationToken = (userEmail,userId) => {
    const token = jwt.sign({
        userId,
        userEmail,
},process.env.JWT_ACCESS_KEY,{
        expiresIn:"24h"
    });
    return token;
}



