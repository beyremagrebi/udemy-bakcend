const User = require("../models/User");
const Devis = require("../models/Devis");
const nodemailer = require("nodemailer");



/**
 * Create a new devis, save it in the database, save the pdf file and send it to the user email
 * @author Nizar Ferchichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @returns {Object} - The HTTP response object
 * @throws {Error} - The error thrown from the database
 * @async
 **/
exports.createDevis = async(req, res) => {
    try {
        console.log(req.file)
        if (!req.file) return res.status(400).json({ message: "Please upload a file" });
        if (!req.body.name || !req.body.customer || !req.body.email || !req.body.address || !req.body.userLocation || !req.body.userLongitude || !req.body.userLatitude) return res.status(400).json({ message: "Please fill all the fields" });
        if (!req.user) return res.status(400).json({ message: "Please login" });
        const { name, customer, email, address, notes, userLocation, userLongitude, userLatitude } = req.body;
        //save the file url as procces.env.SERVER_URL + filename
        const fileURl = process.env.SERVER_URL + req.file.filename;
        const createdBy = req.user._id;
        const newDevis = new Devis({ name, customer, email, address, notes, createdBy, fileURl, userLocation, userLongitude, userLatitude });
        await newDevis.save();
        res.status(201).json({ message: "Devis created successfully" });
        //send the pdf file to the user email
        const transporter = nodemailer.createTransport({
            service: "Gmail",
            auth: {
                user: process.env.EMAIL_ADDRESS,
                pass: process.env.EMAIL_PASS
            }
        });
        const mailOptions = {
            from: process.env.EMAIL,
            to: email,
            subject: "Devis",
            text: "Ci joint, vous trouverez votre devis demandé",
            attachments: [{
                filename: req.file.filename,
                path: req.file.path,
                contentType: 'application/pdf'
            }]
        };
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log(error);
            }
            console.log("Email sent: " + info.response);
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

/**
 * Get the list of devis a user has created, requires sending a token
 * @author Nizar Ferchichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @returns {Object} - The HTTP response object
 * @throws {Error} - The error thrown from the database
 * @async
 **/
exports.getAllDevis = async(req, res) => {
    const userId = req.user._id;
    try {
        const devis = await Devis.find({ createdBy: userId }).populate("createdBy", "firstName lastName imageUrl");
        res.status(200).json({
            message: "Devis fetched successfully",
            devis: devis
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

/**
 * Get the list of devis a user (id) has created, this function only works for super-admin
 * @author Nizar Ferchichi
 * @param {Object} req - The HTTP request object
 * @param {Object} res - The HTTP response object
 * @returns {Object} - The HTTP response object
 * @throws {Error} - The error thrown from the database
 * @async
 **/
exports.getUserDevis = async(req, res) => {
    const userRole = req.user.role;
    const userId = req.params.id;
    try {
        if (userRole == "super-admin") {
            const devis = await Devis.find({ createdBy: userId }).populate("createdBy", "firstName lastName imageUrl");
            return res.status(200).json({
                message: "User Devis fetched successfully",
                devis: devis
            });
        } else {
            res.status(401).json({ message: "You are not authorized to access this resource" });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}