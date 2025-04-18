const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");

class BlocService {
    constructor(blocModel, scholariteConfigModel, salleModel,SubjectTypeModel, scholariteType,) {
        this.blocModel = blocModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.salleModel = salleModel;
        this.scholariteType = scholariteType;
        this.SubjectTypeModel = SubjectTypeModel ;
    }

    async createBloc(req, res) {
        const blocs = req.body;
        try {
            const user = req.user;
            let scholarityConfigId;

            if (user) {
                // todo check for the role
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                //check if req.body is an array and not empty
                if (!Array.isArray(blocs) || blocs.length === 0) {
                    return res.status(400).json({ message: 'Veuillez insérer au moins un bloc' });
                }
                const otherBlocsNames = (await this.blocModel.find({ scholarityConfigId })).map((bloc) => bloc.name);

                const blocsToInsert = [];
                for (const bloc of blocs) {
                    const isDublicated = comparerSansEspacesEtCases(bloc.name, otherBlocsNames)
                    if (isDublicated) return res.status(400).json({ message: `Le nom du bloc "${bloc.name}" existe dejà, merci de saisir un autre nom !` });

                    const newBloc = new this.blocModel({
                        name: bloc.name,
                        scholarityConfigId: scholarityConfigId,
                    });

                    blocsToInsert.push(newBloc);

                }
                // Insert blocs into the database
                const savedBlocs = await this.blocModel.insertMany(blocsToInsert);
                //find the scholarityConfig
                const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
                //update the scholarityConfig
                config.blocs.push(...savedBlocs.map((bloc) => bloc._id));
                await config.save();
                return res.status(200).json({ message: 'Blocs ajoutés avec succès', savedBlocs });

            } else {
                return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }

        } catch (error) {
            res.status(500).json(error.message);
        }
    }
    async getOneBloc(req, res) {
        const { blocId } = req.params;
        try {
            // Retrieve the bloc with the specified ID
            const bloc = await this.blocModel.findById(blocId);
            if (!bloc) return res.status(404).json({ message: 'Bloc non trouvé' });
            // Return the bloc as a JSON response with a status code of 200
            res.status(200).json(bloc);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllBloc(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            // Retrieve all blocs with the specified facility ID
            const blocs = await this.blocModel.find({ scholarityConfigId }).populate("salles");

            // Return the blocs as a JSON response with a status code of 200
            res.status(200).json(blocs);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllBlocPagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination; // Destructure page and limit from req.pagination

        try {
            // Query blocs with pagination and populate salles
            const blocs = await this.blocModel.find({ scholarityConfigId })
                .populate('salles')
                .skip((page - 1) * limit)
                .limit(limit);

            // Get total count for pagination info
            const totalBlocs = await this.blocModel.countDocuments({ scholarityConfigId });

            res.status(200).json({
                data: blocs,
                totalPages: Math.ceil(totalBlocs / limit),
                currentPage: page,
            });
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async updateBloc(req, res) {
        const { id } = req.params;

        try {
            // Check if the name is empty
            if (req.body.name === "") {
                return res.status(400).json({ message: "Name is required" });
            }
            const bloc = await this.blocModel.findById(id);
            if (!bloc) {
                return res.status(404).json({ message: "Bloc not found" });
            }
            //if the bloc scholarityConfigId is not present in one of the user.ownedfacilities return an error
            const config = await this.scholariteConfigModel.findById(bloc.scholarityConfigId);
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }
            // find the others blocs in the same config
            const otherBlocs = await this.blocModel.find({ scholarityConfigId: bloc.scholarityConfigId });
            const isDublicateBlocNames = comparerSansEspacesEtCases(req.body.name, otherBlocs.map((d) => {
                if (d._id.toString() !== id) {
                    return d.name;
                }
            }))
            // if the name already exists, return an error
            if (isDublicateBlocNames) {
                return res.status(400).json({ message: `Le nom du bloc "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
            }
            // update the name
            bloc.name = req.body.name;
            await bloc.save();

            // Return the updated bloc object
            return res.status(200).json(bloc);
        } catch (error) {
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async deleteBloc(req, res) {
        // Extracting the blocId from request parameters
        const { id } = req.params;

        try {
            // Finding the bloc by its ID
            const bloc = await this.blocModel.findById(id);

            // If bloc is not found, return a 404 response
            if (!bloc) {
                return res.status(404).json({ message: "Bloc not found" });
            }

            // Deleting the bloc
            await bloc.deleteOne();

            // Finding the associated UniversityScholarityConfig by its ID
            const config = await this.scholariteConfigModel.findById(bloc.scholarityConfigId);

            // If config is not found, return a 404 response
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }

            // Removing the bloc from the config's list of blocs
            config.blocs.pull(bloc._id);

            // Saving the updated config
            await config.save();

            // Returning a 200 success response
            res.status(200).json({ message: "Bloc deleted successfully" });
        } catch (error) {
            // Returning a 500 internal server error response
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async getSallesByBloc(req, res) {
        const { scholarityConfigId, blocId } = req.params;
        try {
            // Check if both scholarityConfigId and blocId are provided
            if (!scholarityConfigId || !blocId) {
                return res.status(400).json({ message: 'Both scholarityConfigId and blocId are required' });
            }

            // Retrieve all salles for the specified bloc within the given scholarityConfigId
            const salles = await this.salleModel.find({ scholarityConfigId, bloc: blocId });

            // Return the salles as a JSON response with a status code of 200
            res.status(200).json(salles);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getBlocBySubjectType(req, res) {
    
      try {
        const {id} = req.params;
    
        const subjectType = await this.SubjectTypeModel.findById(id)
          .populate("bloc")
    
    
        if (!subjectType) {
          return res.status(404).json({ message: "SubjectType not found" });
        }
    
        const bloc = await this.blocModel.findById(subjectType.bloc)
    
    
    
        return res.json({
          bloc,
        });
      } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Something went wrong", error: error.message });
      }
    }
    async getInstructorBySubjectType(req, res) {
      try {
        const {id} = req.params;
    
    
        const subjectType = await this.SubjectTypeModel.findById(id)
        .populate({
          path: "profs",
          select: "firstName lastName _id"
        })
    
        if (!subjectType) {
          return res.status(404).json({ message: "SubjectType not found" });
        }
    
        const instructors = subjectType.profs;
    
        return res.json({
          instructors,
        });
      } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Something went wrong", error: error.message });
      }
    }

}

module.exports = BlocService;
