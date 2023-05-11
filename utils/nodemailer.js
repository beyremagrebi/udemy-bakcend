const nodemailer = require('nodemailer');

const sendEmail = async (email, subject, htmlEmailBody) => {
    try {
        
        const transporter = nodemailer.createTransport({
            service: "Gmail",
            auth: {
                user: process.env.EMAIL_ADDRESS,
                pass: process.env.EMAIL_PASS
            }
        });
        
        await transporter.sendMail({
            from: process.env.EMAIL_ADDRESS,
            to: email,
            subject: subject,
            html: htmlEmailBody
        });
        console.log('email sent sucessfully');


    } catch (error) {
        console.log(error.message, 'email not sent');
        return 
    }
}

module.exports = sendEmail;