/**
 * Audit logger service — records all CRUD operations for compliance.
 */

export enum AuditAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  EXPORT = 'EXPORT',
  PRINT = 'PRINT',
  SHARE = 'SHARE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  ASSIGN = 'ASSIGN',
  CANCEL = 'CANCEL',
  ACCESS = 'ACCESS',
  CONFIGURE = 'CONFIGURE',
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId?: string;
  actorName?: string;
  actorRole?: string;
  hospitalId?: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  changes?: Record<string, { oldValue: unknown; newValue: unknown }>;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  result: 'success' | 'failure';
  errorMessage?: string;
}

export interface AuditLogFilter {
  actorId?: string;
  hospitalId?: string;
  entityType?: string;
  entityId?: string;
  action?: AuditAction;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogQueryResult {
  logs: AuditLog[];
  total: number;
  page: number;
  totalPages: number;
}

export class AuditLoggerService {
  // Storage abstraction — in production, write to a dedicated audit DB table or log stream
  private logs: AuditLog[] = [];

  async log(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<AuditLog> {
    const entry: AuditLog = {
      ...log,
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    this.logs.push(entry);
    return entry;
  }

  async query(filter: AuditLogFilter): Promise<AuditLogQueryResult> {
    let results = [...this.logs];

    if (filter.actorId) results = results.filter(l => l.actorId === filter.actorId);
    if (filter.hospitalId) results = results.filter(l => l.hospitalId === filter.hospitalId);
    if (filter.entityType) results = results.filter(l => l.entityType === filter.entityType);
    if (filter.entityId) results = results.filter(l => l.entityId === filter.entityId);
    if (filter.action) results = results.filter(l => l.action === filter.action);
    if (filter.fromDate) results = results.filter(l => l.timestamp >= filter.fromDate!);
    if (filter.toDate) results = results.filter(l => l.timestamp <= filter.toDate!);

    const total = results.length;
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const offset = (page - 1) * limit;

    return {
      logs: results.slice(offset, offset + limit),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    return this.logs.filter(l => l.entityType === entityType && l.entityId === entityId);
  }

  async findByActor(actorId: string, fromDate?: string, toDate?: string): Promise<AuditLog[]> {
    let results = this.logs.filter(l => l.actorId === actorId);
    if (fromDate) results = results.filter(l => l.timestamp >= fromDate);
    if (toDate) results = results.filter(l => l.timestamp <= toDate);
    return results;
  }

  async clear(): Promise<void> {
    this.logs = [];
  }
}
