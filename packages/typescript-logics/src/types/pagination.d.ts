import { Request } from "express";

export interface PaginationRequest extends Request {
    pagination?: {
        page: number;
        limit: number;
    };
}

export interface PaginationAndUserRequest extends PaginationRequest {
    user?: {
        _id: string;
        role: string;
    }
}