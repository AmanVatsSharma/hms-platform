import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const subdomain = req.hostname.split('.')[0];
    const hospitalId =
      req.headers['x-hospital-id'] ??
      req.headers['x-hospital'] ??
      (subdomain && subdomain !== 'www' && subdomain !== 'localhost' ? subdomain : undefined);

    if (hospitalId && typeof hospitalId === 'string') {
      req['hospitalId'] = hospitalId;
    }

    next();
  }
}
