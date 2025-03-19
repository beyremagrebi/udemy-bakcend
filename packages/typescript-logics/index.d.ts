import { Request, Response } from "express";
declare module "typescript-logics/lycee/controllers/plans-detude/classe" {
    export function addClasse(req: Request, res: Response): void;
    export function getAllClasses(req: Request, res: Response): void;
    export function getOneClasse(req: Request, res: Response): void;
    export function updateClasse(req: Request, res: Response): void;
    export function deleteClasse(req: Request, res: Response): void;
}
