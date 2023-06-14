const Level = require('../models/Level.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels
const addLevels = async (req, res, next) => {

    try {
        
        // todo authorization part...

        const levels = req.body;
        
        // data validation loop...
        if(!levels || !Array.isArray(levels) || levels.length === 0) {
            return res.status(400).json({ message: 'please prived a valid array of levels'});
        }

        for(const level of levels) {
            console.log(level);
        }
        // end of the validation loop phase...

        const addedLevels = new Array();
        for(const level of levels) {
            const newLevel = new Level(level);
            addedLevels.push(await newLevel.save());
        }

        return res.status(200).json({message: 'speciality added sucessfully', addedLevels});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }


};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-levels/:enterpriseId
const getAllLevels = async (req, res, nest) => {
    try {
        const enterpriseId = req.params['enterpriseId'];
        const levels = await Level.find({ enterpriseId });
        return res.status(200).json({ levels });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-level/:levelId
const updateLevelById = async (req, res, next) => {
    try {
        const levelId = req.params['levelId'];
        const level = req.body;

        await Level.findByIdAndUpdate(levelId, level);

        res.status(200).json({ message: `level with id ${levelId} updated successfully...`});

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-level/:levelId
const deleteLevelById = async (req, res, next) => {
    try {

        const levelId = req.params['levelId'];

        const { acknowledged, deletedCount } = await Level.deleteOne({ '_id': levelId });
        
        if(acknowledged === true && deletedCount > 0) {
            return res.status(201).json({message: `level with id ${levelId} deleted successfully`});
        } else {
            return res.status(400).json({message: `level with id ${levelId} does not deleted ${ deletedCount === 0 && 'becouse it does not exist in our database'}`});
        }

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = { addLevels, getAllLevels, updateLevelById, deleteLevelById};