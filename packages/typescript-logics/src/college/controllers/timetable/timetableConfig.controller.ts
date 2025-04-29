import { Request, Response } from 'express';
import moment from 'moment';
import TimetableConfigService from '../../../services/timetable/timetableconfig.service';
import TimetableConfigCollege from '../../models/timetable.config.model';
import { calculateDayTimeSlots } from '../Helper/timetableHelper';

// Initialize TimetableConfigService for "lycee"
const timetableConfigService = new TimetableConfigService({
  TimetableConfigModel: TimetableConfigCollege,
  scholarityConfigType: 'college',
});

// Create a new timetable config
export const createTimetableConfigCollege = async (req: Request, res: Response) => {
  return await timetableConfigService.createTimetableConfig(req, res);
};

// Get timetable config by facility
export const getByFacilityCollege = async (req: Request, res: Response) => {
  return await timetableConfigService.getByFacility(req, res);
};

// Get timetable config by ID
export const getByIdCollege = async (req: Request, res: Response) => {
  return await timetableConfigService.getById(req, res);
};

// Update a timetable config
export const updateTimetableConfigCollege = async (req: Request, res: Response) => {
  return await timetableConfigService.updateTimetableConfig(req, res);
};

// Delete a timetable config by ID
export const deleteTimetableConfigCollege = async (req: Request, res: Response) => {
  return await timetableConfigService.deleteTimetableConfig(req, res);
};

// Delete all timetable configs
export const deleteAllTimetableConfigsCollege = async (
  req: Request,
  res: Response,
) => {
  return await timetableConfigService.deleteAllTimetableConfigs(req, res);
};
export const timeRangeCollege = async (req: Request, res: Response) => {
  const { today } = req.query;
  const { id } = req.params;

  try {
    const daysOfWeek = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    const formattedToday = daysOfWeek[moment(today as any, 'DD/MM/YYYY').day()];

    const timetableConfig = await TimetableConfigCollege.findOne({
      MainPlanning: id,
    });
    const workingDay = timetableConfig?.workingDays.find(
      (day: { day: string }) => day?.day === formattedToday,
    );
    const timeslots = calculateDayTimeSlots(workingDay, timetableConfig);
    console.log('timeslots', timeslots);
    return res.json(timeslots);
  } catch (error) {
    console.log(error);
    return res.status(400).json(error);
  }
};
