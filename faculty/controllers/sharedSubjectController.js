const { default: mongoose } = require("mongoose");
const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const SharedSubject = require("../models/SharedSubject");

/**
 * The req.body object must contain the following properties:
 * - name: The name of the shared subject
 * - instructor: The ID of the instructor
 * - sharedWithClasses: An array of class IDs that the subject is shared with
 * - isPaid: A boolean indicating whether the subject is paid or not
 * - price: The price of the subject if it is paid
 * @author Med Aziz Guennichi
 * @description Creates a new shared subject
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @returns {Promise<void>}
 */
exports.createSharedSubject = async (req, res) => {
    const { name, instructor, sharedWithClasses, isPaid, price } = req.body;
    const scholarityConfigId = req.query.scholarityConfigId;

    if (!scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId is required' });
    }

    const user = req.user;
    if (!user) {
        return res.status(403).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
    }

    if (!name) {
        return res.status(400).json({ message: 'Name is required' });
    }

    /**
     * Check if a shared subject with the same name already exists
     */
    const existingSharedSubject = await SharedSubject.findOne({ name });
    if (existingSharedSubject) {
        return res.status(400).json({ message: `Le nom de la matière "${name}" existe déjà, merci de saisir un autre nom !` });
    }

    /**
     * Create a new shared subject
     */
    const newSharedSubject = new SharedSubject({
        name,
        instructor,
        scholarityConfigId,
        sharedWithClasses: sharedWithClasses || [],
        isPaid: isPaid || false, // Default to free if not specified
        price: isPaid ? price || 0 : 0, // Set price only if the subject is paid
    });

    try {
        /**
         * Save the shared subject and update the scholarity configuration
         */
        const [savedSharedSubject, savedConfig] = await Promise.all([
            newSharedSubject.save(),
            UniversityScholarityConfig.findByIdAndUpdate(scholarityConfigId, { $push: { sharedSubjects: newSharedSubject._id } }, { new: true }),
        ]);

        if (!savedSharedSubject || !savedConfig) {
            return res.status(500).json({ message: 'Failed to save the shared subject' });
        }

        return res.status(200).json({ message: 'Shared subject created successfully', savedSharedSubject });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error?.message || 'Internal server error' });
    }
};

/**
 * Retrieves a shared subject by its ID.
 * @author Med Aziz Guennichi
 *
 * @param {string} id - The ID of the shared subject to retrieve.
 * @returns {Promise<Object>} The shared subject document.
 *
 * @throws {Error} If the shared subject is not found.
 */
exports.getOneSharedSubject = async (req, res) => {
    const { id } = req.params;

    try {
        /**
         * Find the shared subject by its ID and populate related fields.
         * @type {import('mongoose').Document & SharedSubject}
         */
        const sharedSubject = await SharedSubject.findById(id)
            .populate('instructor sharedWithClasses')
            .lean()
            .exec();

        if (!sharedSubject) {
            return res.status(404).json({ message: 'Shared subject not found' });
        }

        // Check if the instructor is valid
        if (!sharedSubject.instructor) {
            return res.status(404).json({ message: 'Instructor not found' });
        }

        // Check if the sharedWithClasses is an array
        if (!Array.isArray(sharedSubject.sharedWithClasses)) {
            return res.status(500).json({ message: 'sharedWithClasses is not an array' });
        }

        res.status(200).json(sharedSubject);
    } catch (error) {
        // Handle invalid ID error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        res.status(500).json({ message: error?.message || 'Internal server error' });
    }
};

/**
 * Retrieves all shared subjects associated with a given scholarity config ID.
 * @author Med Aziz Guennichi
 * @async
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} JSON response containing the list of shared subjects.
 */
exports.getAllSharedSubjects = async (req, res) => {
    const { scholarityConfigId } = req.params;

    try {
        // Check if the scholarityConfigId is provided
        if (!scholarityConfigId) {
            return res.status(400).json({ message: 'scholarityConfigId is required' });
        }

        // Find all shared subjects associated with the given scholarityConfigId
        const sharedSubjects = await SharedSubject.find({ scholarityConfigId })
            .populate('instructor');

        // Check if the shared subjects exist
        if (!sharedSubjects) {
            return res.status(404).json({ message: 'Shared subjects not found' });
        }

        // Return the list of shared subjects
        res.status(200).json(sharedSubjects);
    } catch (error) {
        // Handle invalid ID error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        // Handle other errors
        res.status(500).json({ message: error?.message || 'Internal server error' });
    }
};

/**
 * Updates a shared subject by its ID.
 * @author Med Aziz Guennichi
 * @async
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} JSON response containing the updated shared subject.
 */
exports.updateSharedSubject = async (req, res) => {
    const { id } = req.params;
    const { name, instructor, sharedWithClasses, isPaid, price } = req.body;

    try {
        // Check if the new name already exists
        const existingSharedSubject = await SharedSubject.findOne({ name, _id: { $ne: id } });
        if (existingSharedSubject) {
            return res.status(400).json({ message: `The name "${name}" already exists` });
        }
        // Find the shared subject by its ID and update its details
        const sharedSubject = await SharedSubject.findByIdAndUpdate(
            id,
            {
                // Update the shared subject's details
                $set: {
                    name,
                    instructor,
                    sharedWithClasses,
                    isPaid,
                    // Set the price to 0 if the subject is not paid
                    price: isPaid ? price || 0 : 0,
                },
            },
            // Return the updated document
            { new: true, runValidators: true }
        ).exec();

        // Check if the shared subject exists
        if (!sharedSubject) {
            return res.status(404).json({ message: 'Shared subject not found' });
        }

        // Return the updated shared subject
        return res.status(200).json(sharedSubject);
    } catch (error) {
        // Handle invalid ID error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        // Handle other errors
        res.status(500).json({ message: error?.message || 'Internal server error' });
    }
};

/**
 * Deletes a shared subject by its ID.
 * @author Med Aziz Guennichi
 * @async
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} JSON response indicating success or failure.
 */
exports.deleteSharedSubject = async (req, res) => {
    const { id } = req.params;

    // Start a new session
    const session = await mongoose.startSession();

    try {
        // Use a transaction to delete the shared subject and update the scholarity configuration
        await session.withTransaction(async () => {
            // Find and delete the shared subject
            const sharedSubject = await SharedSubject.findByIdAndDelete(id, { session });

            if (!sharedSubject) {
                throw new Error('Shared subject not found');
            }

            // Update the scholarity configuration by removing the shared subject from the shared subjects array
            await UniversityScholarityConfig.updateOne(
                { _id: sharedSubject.scholarityConfigId },
                { $pull: { sharedSubjects: sharedSubject._id } },
                { session }
            );
        });

        // Return a success response
        res.status(200).json({ message: 'Shared subject deleted successfully' });
    } catch (error) {
        // Handle invalid ID error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        // Handle other errors
        res.status(500).json({ message: error?.message || 'Internal server error' });
    } finally {
        // End the session
        await session.endSession();
    }
};

/**
 * Retrieves shared subjects by their `isPaid` property.
 * @author Med Aziz Guennichi
 * @async
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {string} req.query.isPaid - The value of the `isPaid` property, either "true" or "false".
 * @param {string} req.query.scholarityConfigId - The ID of the scholarity configuration.
 * @returns {Object} JSON response containing the list of shared subjects.
 */
exports.getSharedSubjectsByIsPaid = async (req, res) => {
    const { isPaid, scholarityConfigId } = req.query;

    if (isPaid === undefined) {
        return res.status(400).json({ message: '"isPaid" query parameter is required' });
    }

    if (!scholarityConfigId) {
        return res.status(400).json({ message: '"scholarityConfigId" query parameter is required' });
    }

    try {
        /**
         * Find shared subjects by their `isPaid` property and `scholarityConfigId`.
         * @type {import('mongoose').Document[] & SharedSubject[]}
         */
        const sharedSubjects = await SharedSubject.find({
            isPaid: isPaid === 'true',
            scholarityConfigId
        }, null, { lean: true }).populate('instructor', null, null, { lean: true });

        if (!sharedSubjects) {
            return res.status(404).json({ message: 'Shared subjects not found' });
        }

        return res.status(200).json(sharedSubjects);
    } catch (error) {
        // Handle invalid ID error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        // Handle other errors
        return res.status(500).json({ message: error?.message || 'Internal server error' });
    }
};
