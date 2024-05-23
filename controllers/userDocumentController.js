const mime = require('mime-types');
const UserDocument = require('../models/UserDocument');
const { UniversityScholarityConfig } = require("../models/scholarity/ScholarityConfig");

exports.getAll = async (req, res) => {
    try {
        res.status(200).json(await UserDocument.find());
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

exports.getMy = async (req, res) => {
    let userId = req.params.userId;

    if (userId) res.status(500).json({ message: 'Provide userId' })

    try {
        res.status(200).json(await UserDocument.find({ userId }));
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

exports.add = async (req, res) => {
    try {
        if (req.file && req.file.filename) {
            let userDocument = req.body;

            userDocument.filename = req.file.filename;
            userDocument.fileType = mime.extension(req.file.mimetype);

            return res.status(201).json(await (new UserDocument(userDocument)).save());
        } else {
            return res.status(500).json({ message: "File invalid" });
        }
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: error.message });
    }
}

exports.update = async (req, res) => {
    try {
        let userDocument = req.body

        if (req.file && req.file.filename) {
            userDocument.filename = req.file.filename
            userDocument.fileType = mime.extension(req.file.mimeType)
        }

        return res.status(200).json(
            await UserDocument.findByIdAndUpdate(
                { _id: req.body._id },
                { $set: userDocument }
            )
        );
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

/**
 * Update an Document status for the KanBan view
 * @author Jamel Bouassida 
 */
exports.updateStatus = async (req, res) => {
    try {
        const document = await UserDocument.findByIdAndUpdate({ _id: req.params.id }, { statut: req.body.statut });
        if (!document) {
            return res.status(404).json({ message: "Document was not found" });
        }
        return res.status(201).json({ message: "Document status updated successfully" });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}


/**
 * Update an Document evaluation for the KanBan view
 * @author Jamel Bouassida 
 */
exports.updateEvaluation = async (req, res) => {
    try {
        const document = await UserDocument.findByIdAndUpdate({ _id: req.params.id }, { statut: req.body.statut });
        if (!document) {
            return res.status(404).json({ message: "Document was not found" });
        }
        return res.status(201).json({ message: "Document status updated successfully" });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}


exports.remove = async (req, res) => {
    try {
        const userDocument = await UserDocument.findById(req.params.id);
        if (!userDocument) return res.status(500).json({ message: 'User document not found' })
        await userDocument.deleteOne();
        return res.status(200).json();
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: error.message })
    }
}