const Pointage = require("../../models/timetable/Pointage"); 

const createPointage = async (req, res) => {
  try {
    const data = req.body;

    const pointage = new Pointage(data);

    const savedPointage = await pointage.save();
    res.status(201).json({
      message: 'Pointage created successfully!',
      data: savedPointage,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating Pointage',
      error: error.message,
    });
  }
};

const updatePointage = async (req, res) => {
  try {
    const { id } = req.params;
    const { validation } = req.body;

    const updatedPointage = await Pointage.findByIdAndUpdate(
      id,
      {
        validation,
      },
      { new: true }
    );

    if (!updatedPointage) {
      return res.status(404).json({
        message: 'Pointage not found',
      });
    }

    res.status(200).json({
      message: 'Pointage updated successfully!',
      data: updatedPointage,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating Pointage',
      error: error.message,
    });
  }
};

const getAllPointages = async (req, res) => {
    try {
      const pointages = await Pointage.find().populate('instructor', 'firstName lastName');
      
      res.status(200).json({
        message: 'Pointage records retrieved successfully!',
        data: pointages,
      });
    } catch (error) {
      res.status(500).json({
        message: 'Error retrieving Pointage records',
        error: error.message,
      });
    }
  };


module.exports = {
  createPointage,
  updatePointage,
  getAllPointages
};
