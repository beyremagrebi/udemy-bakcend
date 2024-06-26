const nodemailer = require("nodemailer");
const axios = require("axios");
// general MUST reuse function for sending emails purpuse
const sendEmail = async (config) => {
  const { service, user, pass, from, to, subject, html, attachments } = config;
  const transporter = nodemailer.createTransport({ service, host: 'smtp.gmail.com', port: 465, secure: true, logger: true, auth: { user, pass } });
  await transporter.sendMail({ from, to, subject, html, attachments });
};


const sendMailToGolangServer = async (config) => {
  const { to, subject, html } = config;
  try {
    await axios.post(`${process.env.GOLANG_MAIL_SERVER}/send-mail`, {
      to,
      subject,
      html
    });
  } catch (error) {
    console.log(error);
  }
}

module.exports = { sendEmail, sendMailToGolangServer };

