const nodemailer = require("nodemailer");


const sendEmail = async (config) => {

  const { service, user, pass, from, to, subject, html } = config;

  const transporter = nodemailer.createTransport({ service, auth: { user, pass } });

  await transporter.sendMail({ from, to, subject, html });

}

module.exports = { sendEmail };