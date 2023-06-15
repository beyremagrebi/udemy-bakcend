const _Module = require("../models/_Module");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-modules
const addModules = async (req, res, next) => {
    try {
        
        // todo authorization part...

        const modules = req.body;
        
        // data validation loop...
        if(!modules || !Array.isArray(modules) || modules.length === 0) {
            return res.status(400).json({ message: 'please prived a valid array of modules'});
        }

        for(const module of modules) {
            
            console.log("todo validation step of this module....", module);
        }
        // end of the validation loop phase...

        const addedModules = new Array();
        for(const level of modules) {
            const newModule = new _Module(level);
            addedModules.push(await newModule.save());
        }

        return res.status(200).json({message: 'speciality added sucessfully', addedModules});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-module/:enterpriseId
const getAllModules = async (req, res, next) => {
    try {
        const enterpriseId = req.params['enterpriseId'];
        const modules = await _Module.find({ enterpriseId });
        return res.status(200).json({ modules });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-module/:moduleId
const updateModuleById = async (req, res, next) => {
    try {
        const moduleId = req.params['moduleId'];
        const module = req.body;

        await _Module.findByIdAndUpdate(moduleId, module);

        res.status(200).json({ message: `module with id ${moduleId} updated successfully...`});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-module/:moduleId
const deleteModuleById = async (req, res, next) => {
    try {

        const moduleId = req.params['moduleId'];

        const { acknowledged, deletedCount } = await _Module.deleteOne({ '_id': moduleId });
        
        if(acknowledged === true && deletedCount > 0) {
            return res.status(201).json({message: `level with id ${moduleId} deleted successfully`});
        } else {
            return res.status(400).json({message: `level with id ${moduleId} does not deleted ${ deletedCount === 0 && 'becouse it does not exist in our database'}`});
        }

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = { addModules, getAllModules, updateModuleById, deleteModuleById };

