const nodeMailer = require("nodemailer")
const { mailTemplate } = require("./mail-template")

exports.sendMail = async (to, subject, options) => {
  try {
    const transporter = nodeMailer.createTransport({
      host: "smtp.zoho.com",
      port: 465,
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
      },
      secure: false,
      service: "zoho",
    })

    let info = await transporter.sendMail({
      from: process.env.EMAIL_ADDRESS,
      to: to,
      subject: subject,
      html: options != null ? mailTemplate(
        options.ticketTag,
        options.title,
        options.priority,
        options.limitDate,
        options.responsable,
        options.oldStatus,
        options.newStatus,
        options.updateDate,
        options.description,
        options.FullName,
      ) : "",
    })

    let message = "Email sent: " + info.response
    console.log(message)
    return { status: true, message }
  } catch (error) {
    let message = "Error sending email: " + error
    console.log(message)
    return { status: false, message }
  }
}