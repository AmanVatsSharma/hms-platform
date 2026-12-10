
import { Injectable, Logger } from '@nestjs/common';

export interface AuditLogEntry {
  hospitalId: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  changes?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);
  private readonly logs: AuditLogEntry[] = [];

  log(data: {
    hospitalId: string;
    userId: string;
    action: string;
    resource: string;
    resourceId: string;
    changes?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): void {
    try {
      const entry: AuditLogEntry = {
        ...data,
        timestamp: new Date(),
      };
      this.logs.push(entry);
      this.logger.log(
        `[AUDIT] hospital=${entry.hospitalId} user=${entry.userId} action=${entry.action} resource=${entry.resource}:${entry.resourceId}`
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to write audit log: ${message}`);
    }
  }

  getLogs(): AuditLogEntry[] {
    return [...this.logs];
  }
}
