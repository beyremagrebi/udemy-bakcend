import { Request, Response } from "express";
import { AttendanceService } from "../../../services/attendance/attendance.service";
import { CollegeConfig } from "square/global/models/ScholarityConfig";
import { PaginationAndUserRequest } from "../../../types/pagination";
import AttendanceCollege from "../../models/attendance.model";

const attendanceService = new AttendanceService({
    attendanceModel: AttendanceCollege,
    scholarityConfigModel: CollegeConfig,
    scholarityConfigType: "college",
});

export const createAttendance = async (req: Request, res: Response) => {
    return await attendanceService.createAttendance(req, res);
};

export const getAttendance = async (req: Request, res: Response) => {
    return await attendanceService.getAttendance(req, res);
};

export const getAllAttendances = async (req: Request, res: Response) => {
    return await attendanceService.getAllAttendances(req, res);
};

export const getAllAttendancesPagination = async (req: PaginationAndUserRequest, res: Response) => {
    return await attendanceService.getAllAttendancesPagination(req, res);
};

export const getAttendanceByClassePagination = async (req: PaginationAndUserRequest, res: Response) => {
    return await attendanceService.getAttendanceByClassePagination(req, res);
};

export const updateAttendance = async (req: Request, res: Response) => {
    return await attendanceService.updateAttendance(req, res);
};

export const deleteAttendance = async (req: Request, res: Response) => {
    return await attendanceService.deleteAttendance(req, res);
};

export const getStudentsByAttendance = async (req: Request, res: Response) => {
    return await attendanceService.getStudentsByAttendance(req, res);
};

export const getAttendanceByClasse = async (req: Request, res: Response) => {
    return await attendanceService.getAttendanceByClasse(req, res);
};