const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");

class SousPeriodeService {
    constructor(sousPeriodeModel, scholariteConfigModel, scholariteType) {
        this.sousPeriodeModel = sousPeriodeModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }

    async CreateSousPeriode(req, res) {
        const sp = req.body // Assuming the request body is an array of sp objects
        try {
            const user = req.user
            let scholarityConfigId

            if (user) {
                // todo check for the user role
                if (!req.query.scholarityConfigId) {
                    return res
                        .status(400)
                        .json({ message: "scholarityConfigId is required" })
                }
                scholarityConfigId = req.query.scholarityConfigId
            } else {
                scholarityConfigId = user.scholarityConfigId
            }

            //check if the scholarityConfigId is valid
            const scholarityConfig = await this.scholariteConfigModel.findById(
                scholarityConfigId
            )
            if (!scholarityConfig) {
                return res
                    .status(400)
                    .json({ message: "scholarityConfigId is not valid" })
            }
            const existingSousPeriodeName = new Set(
                (await this.sousPeriodeModel.find({ scholarityConfigId })).map((sp) =>
                    sp.name.toLowerCase()
                )
            )
            const otherSousPeriodeNames = (
                await this.sousPeriodeModel.find({ scholarityConfigId })
            ).map((sp) => sp.name)
            const sousPeriodesToInsert = []
            for (const sousPeriod of sp) {
                if (!sousPeriod.start) {
                    return res
                        .status(400)
                        .json({ message: "Date de début est obligatoire" })
                }

                if (!sousPeriod.end) {
                    return res
                        .status(400)
                        .json({ message: "Date de fin est obligatoire" })
                }
                if (!sousPeriod.type) {
                    return res.status(400).json({ message: "Type est obligatoire" })
                }

                const isDublicated = comparerSansEspacesEtCases(
                    sousPeriod.name,
                    otherSousPeriodeNames
                )
                if (isDublicated) {
                    return res.status(400).json({
                        message: `Le nom du sous periode exist deja :${sousPeriod.name}`,
                    })
                }
                const newSous = new this.sousPeriodeModel({
                    name: sousPeriod.name,
                    type: sousPeriod.type,
                    start: sousPeriod.start,
                    end: sousPeriod.end,
                    scholarityConfigId: scholarityConfigId,
                })
                sousPeriodesToInsert.push(newSous)
                existingSousPeriodeName.add(sousPeriod.name)
            }
            const savedSousPeriode = await this.sousPeriodeModel.insertMany(
                sousPeriodesToInsert
            )

            //update the scholarityConfig
            scholarityConfig.sousPeriodes.push(
                ...savedSousPeriode.map((sousPeriode) => sousPeriode._id)
            )
            await scholarityConfig.save()
            return res.status(200).json({
                message: "Sous periode created successfully",
                savedSousPeriode,
            })
        } catch (error) {
            return res.status(500).json({ message: error.message })
        }
    }
    async getAllSousPeriodes(req, res) {
        const { scholarityConfigId } = req.params
        try {
            const sousPeriodes = await this.sousPeriodeModel.find({
                scholarityConfigId,
            })
            res.status(200).json(sousPeriodes)
        } catch (error) {
            console.log(error)
            res.status(500).json({ message: "Internal Server Error" })
        }
    }
    async getAllSousPeriodesPagination(req, res) {
        const { scholarityConfigId } = req.params
        const { page, limit } = req.pagination // Extract pagination parameters
        const { name, type, datedebut, datefin } = req.query

        try {
            if (!scholarityConfigId) {
                return res
                    .status(400)
                    .json({ message: "scholarityConfigId is required" })
            }
            const filters = { scholarityConfigId }
            if (name) filters.name = { $regex: name, $options: "i" }
            if (datedebut) filters.start = { $gte: datedebut }
            if (datefin) filters.end = { $lte: datefin }
            if (type) filters.type = type
            // Query sous periodes with pagination and populate modules
            const sousPeriodes = await this.sousPeriodeModel.find(filters)
                .skip((page - 1) * limit)
                .limit(limit)

            // Get total count for pagination info
            const totalSousPeriodes = await this.sousPeriodeModel.countDocuments(filters)

            res.status(200).json({
                data: sousPeriodes,
                totalPages: Math.ceil(totalSousPeriodes / limit),
                currentPage: page,
            })
        } catch (error) {
            console.error(error) // Log error to console
            res.status(500).json({ message: "Internal Server Error" }) // Respond with internal server error
        }
    }
    async getOneSousPeriode(req, res) {
        const { sousPeriodeId } = req.params
        try {
            const sousPeriode = await this.sousPeriodeModel.findById(sousPeriodeId);
            if (!sousPeriode)
                return res.status(404).json({ message: "Sous periode non trouvé" })
            res.status(200).json(sousPeriode)
        } catch (error) {
            console.log(error)
            res.status(500).json({ message: "Internal Server Error" })
        }
    }

    async updateSousPeriode(req, res) {
        const { id } = req.params
        try {
            const sousPeriode = await this.sousPeriodeModel.findById(id)
            if (!sousPeriode)
                return res.status(404).json({ message: "Sous Periode not found" })

            if (!req.body.type) {
                return res.status(400).json({ message: "Type est obligatoire" })
            }
            // Check if start is provided
            if (!req.body.start) {
                return res
                    .status(400)
                    .json({ message: "Date de début est obligatoire" })
            }

            // Check if start is provided
            if (!req.body.end) {
                return res.status(400).json({ message: "Date de fin est obligatoire" })
            }
            const otherSousPeriodes = await this.sousPeriodeModel.find({
                scholarityConfigId: sousPeriode.scholarityConfigId,
            })
            const isDublicatSousPeriodeNames = comparerSansEspacesEtCases(
                req.body.name,
                otherSousPeriodes.map((sp) => {
                    if (sp._id.toString() !== id) {
                        return sp.name
                    }
                })
            )
            if (isDublicatSousPeriodeNames)
                return res.status(400).json({
                    message: `Le nom du sous periode existant :${req.body.name}`,
                })
            sousPeriode.name = req.body.name
            sousPeriode.type = req.body.type
            sousPeriode.start = req.body.start
            sousPeriode.end = req.body.end
            await sousPeriode.save()
            return res.status(200).json(sousPeriode)
        } catch (error) {
            console.log(error)
            res.status(500).json({ message: "Internal Server Error" })
        }
    }

    async deleteSousPeriode(req, res) {
        const { id } = req.params
        try {
            const sousPeriode = await this.sousPeriodeModel.findById(id)
            if (!sousPeriode)
                return res.status(404).json({ message: "Sous periode not found" })
            const config = await this.scholariteConfigModel.findById(
                sousPeriode.scholarityConfigId
            )
            config && config.sousPeriodes.pull(sousPeriode._id)
            config && (await config.save())
            await sousPeriode.deleteOne()
            res.status(200).json({ message: "Sous periode deleted" })
        } catch (error) {
            console.log(error)
            res.status(500).json({ message: "Internale Server Error" })
        }
    }
}

module.exports = SousPeriodeService;