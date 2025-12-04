import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export type Role = 'super_admin' | 'admin' | 'head_department' | 'branch_manager' | 'staff';

export interface JwtPayload {
  id: number;
  role: Role;
  branch_id?: number;
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'access-dev') as JwtPayload;
    (req as any).user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

export function authorize(allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as JwtPayload | undefined;
    if (!user || !allowed.includes(user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

