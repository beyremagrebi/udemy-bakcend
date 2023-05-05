const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const Token = require('../models/Token.js');

const sendEmail = require('../utils/nodemailer.js');


//------------------------------------------------------------------------------------------------------------------------------------------ POST => /api/login
const login = async (req, res, next) => {
    
    const { email, password, stayConnected } = req.body; // to do ( handle the stayConnected variable )
    let existingUser = undefined;
    try {
        existingUser = await User.findOne({ email: email });
        if(!existingUser || password !== existingUser['password']) {
            return res.status(401).json({
                message: 'invalid credentials'
            });
        }
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            message: error.message,
        });
    }

    // credentials are valid => token generation part...
    let token = undefined;
    try {
        const payload = { ...existingUser['_doc'] };
        delete payload['password'];
        
        token = jwt.sign(payload, process.env.JWT_KEY, { expiresIn: '48h'});

        res.status(200).json({
            message: 'user logedin successfully',
            accessToken: token
        });

    } catch (error) {
        console.log('token generation error...');
        console.log(error.message);
        return res.status(500).json({
            message: error.message,
        });
    }
};


//------------------------------------------------------------------------------------------------------------------------------------------ POST => /api/reset-password
const resetPasswordRequest = async (req, res, next) => {
    // send the password reset link

    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if(!user) {
            return res.status(400).json({ message: "user with given email doesn't exist" });
        }

        let token = await Token.findOne({ userId: user['_id']});

        if(!token) {
            token = await new Token({
                userId: user['_id'],
                token: crypto.randomBytes(32).toString('hex')
            }).save();
        }

        const link = `${process.env.FRONT_BASE_URL}/reset-password/${user['_id']}/${token['token']}`;
        sendEmail(email, 'link for reseting your password', `<h3> <a href="${link}"> click here to reset your password: ${link} </a> </h3>`);
        res.status(200).json({
            message: 'password reset link sent to your email account'
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            message: "An error occured"
        });
    }

};

//------------------------------------------------------------------------------------------------------------------------------------------ POST => /api/reset-password/:userId/:token

const resetPasswordVerification = async (req, res, next) => {
    // reset user password verification
    try {
        const user = await User.findById(req.params['userId']);
        if(!user) {
            return res.status(400).json({message: 'invalid link'});
        }
        const token = await Token.findOne({
            userId: user['_id'],
            token: req.params['token']
        });

        if(!token) {
            return res.status(400).json({message: 'link invalid or expired'});
        }

        // the password changing part...
        user['password'] = req.body['newPassword'];
        await user.save(); // save the new password changes
        await Token.deleteOne({ _id: token['_id']}); // delete the token document in the database
        res.status(201).json({message: 'password reset sucessfully.'});

    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            message: "An error occured"
        });
    }
}




module.exports = { login, resetPasswordRequest, resetPasswordVerification };