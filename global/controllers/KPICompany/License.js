const Licence = require('../../models/Licence');  // Adjust the path according to your structure

exports.LicencePeriode = async (req, res) => {
    try {
        const user = req.user.enterpriseId;
        const enterpriseId = req.enterpriseId;

        const licence = await Licence.findOne({ user })
            .populate({
                path: 'enterpriseId',
                select: 'name'  // This assumes you want to populate the name of the enterprise from the Enterprise model
            });

        if (!licence) {
            return res.status(404).json({ message: 'No license found for this enterprise.' });
        }
        const formatDate = (date) => {
            const day = date.getDate().toString().padStart(2, '0');     // Get day and pad with zero if needed
            const month = (date.getMonth() + 1).toString().padStart(2, '0');  // Get month (+1 because it's zero-based) and pad with zero if needed
            const year = date.getFullYear().toString().slice(-2);      // Get year and take only the last two digits
            return `${day}-${month}-${year}`;
        };
        // Formatting to a readable string
        const activePeriods = licence.activePeriods.map(period => {
            const startDate = new Date(period.startAt * 1000);  // converting seconds back to milliseconds
            const endDate = new Date(period.endAt * 1000);
            const startDateFormatted = formatDate(startDate);  // Format start date
            const endDateFormatted = formatDate(endDate);      // Format end date
            return { startDate: startDateFormatted, endDate: endDateFormatted };
        });

        // Function to format date to "jj-mm-yy"
        

        // Sending the response with only the necessary data
        res.status(200).json({
            activePeriods: activePeriods
        });
    } catch (err) {
        console.error('Error retrieving license details:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
