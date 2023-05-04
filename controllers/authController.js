const jwt = require('jsonwebtoken');
const User = require('../models/User.js');

const login = async (req, res, next) => {
    
    const { email, password } = req.body;
    let existingUser = undefined;
    try {
        existingUser = await User.findOne({ email: email });
        if(!existingUser || password !== existingUser['password']) {
            throw new Error('invalid credentials');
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
        payload['exp'] = new Date(new Date().getTime() + 1000 * 60 * 60 * 48 ).getTime();
        console.log(payload);
        token = jwt.sign(payload, process.env.JWT_KEY); // 2 days in the future 1000milliseconds * 60 = 1seconde * 60 = 1hour * 48 = 2days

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

module.exports = { login };