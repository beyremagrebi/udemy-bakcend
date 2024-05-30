/** @author Jamel Bouassida */

const mime = require('mime-types');
const Assignment = require('../models/Assignment');

exports.getAll = async (req, res) => {
    try {
        res.status(200).json(await Assignment.find());
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

exports.getById = async (req, res) => {
    let assignmentId = req.params.id;

    if (!assignmentId) res.status(500).json({ message: 'Provide assignmentId' })

    try {
        res.status(200).json(await Assignment.findOne({'_id' : assignmentId}));
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

exports.getMy = async (req, res) => {
    let userId = req.params.userId;

    if (userId) res.status(500).json({ message: 'Provide userId' })

    try {
        res.status(200).json(await Assignment.find({ userId }));
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

exports.add = async (req, res) => {
    try {
        if (req.file && req.file.filename) {
            let assignment = req.body;

            assignment.filename = req.file.filename;
            assignment.fileType = mime.extension(req.file.mimetype);

            return res.status(201).json(await (new Assignment(assignment)).save());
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
        let assignment = req.body

        if (req.file && req.file.filename) {
            assignment.filename = req.file.filename
            assignment.fileType = mime.extension(req.file.mimeType)
        }

        return res.status(200).json(
            await Assignment.findByIdAndUpdate(
                { _id: req.body._id },
                { $set: assignment }
            )
        );
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
}

exports.updateStatus = async (req, res) => {
    try {
        const document = await Assignment.findByIdAndUpdate({ _id: req.params.id }, { statut: req.body.statut });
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
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(500).json({ message: 'User document not found' })
        await assignment.deleteOne();
        return res.status(200).json();
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: error.message })
    }
}