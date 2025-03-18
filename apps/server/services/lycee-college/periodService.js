class PeriodService {
    constructor(periodeModel, scholariteConfigModel, scholariteType) {
        this.periodeModel = periodeModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }
    async addPeriode(req, res) {
        const periodes = req.body;
        try {
            if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
            const scholarityConfigId = req.query.scholarityConfigId;
            const existingPeriodName = new Set(
                (await this.periodeModel.find({ scholarityConfigId })).map((per) => per.name.toLowerCase())
            );
            const periodesToInsert = [];
            for (const period of periodes) {
                // Checking if name and date are provided
                if (!period.name) return res.status(400).json({ message: "Name is required" });
                // Checking for duplicate period names
                if (existingPeriodName.has(period.name.toLowerCase())) return res.status(400).json({ message: `Le nom du periode exist deja : ${period.name}` });
                // Creating new periode instance
                const newPeriode = new this.periodeModel({ name: period.name, startDate: period.startDate, endDate: period.endDate, scholarityConfigId: scholarityConfigId });
                periodesToInsert.push(newPeriode); // Adding new periode to insert array
                existingPeriodName.add(period.name);
            }
            // Retrieving scholarity config and updating periods
            const config = await this.scholariteConfigModel.findById(scholarityConfigId);
            if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
            // Inserting periods into database
            const savedPeriodes = await this.periodeModel.insertMany(periodesToInsert);
            config.periodes.push(...savedPeriodes.map(per => per._id));
            await config.save(); // Saving config changes
            // Responding with success message and saved periodes
            res.status(201).json({ message: "Periodes ajoutes avec succes", savedPeriodes });
        } catch (error) {
            console.error(error); // Logging error
            res.status(500).json({ message: "Internal server error" }); // Responding with internal server error
        }
    }

    async getAllPeriodes(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const periodes = await this.periodeModel.find({ scholarityConfigId }).populate("classes");
            res.status(200).json(periodes);
        } catch (error) {
            console.error(error); // Logging error
            res.status(500).json({ message: "Internal server error" }); // Responding with internal server error
        }
    }
    async getAllPeriodesPagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination; // Extract pagination parameters
        const { name, startDate, endDate } = req.query;
        try {
            const filters = { scholarityConfigId };
            if (name) filters.name = { $regex: name, $options: "i" };
            if (startDate) filters.startDate = { $gte: startDate };
            if (endDate) filters.endDate = { $lte: endDate };
            // Query periodes with pagination
            const periodes = await this.periodeModel.find(filters)
                .skip((page - 1) * limit)
                .limit(limit);

            // Get total count for pagination info
            const totalPeriodes = await this.periodeModel.countDocuments(filters);

            res.status(200).json({
                data: periodes,
                totalPages: Math.ceil(totalPeriodes / limit),
                currentPage: page,
            });
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal server error" }); // Respond with internal server error
        }
    }
    async getOnePeriode(req, res) {
        const { id } = req.params;
        try {
            const period = await this.periodeModel.findById(id);
            if (!period) return res.status(404).json({ message: "Periode not found" });
            res.status(200).json(period);
        } catch (error) {
            console.error(error); // Logging error
            res.status(500).json({ message: "Internal server error" }); // Responding with internal server error
        }
    }
    async updatePeriod(req, res) {
        const { id } = req.params;
        try {
            // Find the period by ID
            const period = await this.periodeModel.findById(id);
            if (!period) return res.status(404).json({ message: "Period not found" });
            // Check if name is provided
            if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });

            let duplicateNames = false;
            // Find other periods with the same scholarityConfigId
            const otherPeriodes = await this.periodeModel.find({ scholarityConfigId: period.scholarityConfigId });
            // Check for duplicate period names
            otherPeriodes.forEach((per) => {
                if (per.name.toLowerCase() === req.body.name.toLowerCase() && per._id.toString() !== id) duplicateNames = true;
            });
            if (duplicateNames) return res.status(400).json({ message: `Le nom de la periode existant : ${req.body.name}` });

            // Update period details
            period.name = req.body.name || period.name;
            period.startDate = req.body.startDate || period.startDate;
            period.endDate = req.body.endDate || period.endDate;
            await period.save(); // Save updated period details

            // Respond with success message and updated period
            res.status(200).json({ message: "Periode updated successfully", period });
        } catch (error) {
            console.error(error); // Logging error
            res.status(500).json({ message: "Internal server error" }); // Responding with internal server error
        }
    }
    async deletePeriod(req, res) {
        const { id } = req.params;
        try {
            // Find the period by ID
            const period = await this.periodeModel.findById(id);
            if (!period) return res.status(404).json({ message: "Period not found" });

            // Find the associated config and remove period from periodes array
            const config = await this.scholariteConfigModel.findById(period.scholarityConfigId);
            config && config.periodes.pull(period._id);
            config && await config.save(); // Save config changes

            //TODO:
            // const classes = await Classe.find({ periode: period._id });
            // for (const cls of classes) {
            //     cls.periode = null;
            //     await cls.save();
            // }

            // Delete the period from database
            await period.deleteOne();
            // Respond with success message
            res.status(200).json({ message: "Periode is deleted successfully" });
        } catch (error) {
            console.error(error); // Logging error
            res.status(500).json({ message: "Internal Server Error" }); // Responding with internal server error
        }
    }
}

module.exports = PeriodService;