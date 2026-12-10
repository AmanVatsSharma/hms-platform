/**
 * Health check service
 */

export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
}

export interface HealthCheckResult {
  name: string;
  status: HealthStatus;
  message?: string;
  responseTime?: number;
  lastChecked: string;
  details?: Record<string, unknown>;
}

export interface SystemHealth {
  status: HealthStatus;
  timestamp: string;
  uptime: number;
  checks: HealthCheckResult[];
}

export type HealthCheckFunction = () => Promise<{ status: HealthStatus; message?: string; details?: Record<string, unknown> }>;

export class HealthCheckService {
  private checks: Map<string, HealthCheckFunction> = new Map();

  register(name: string, check: HealthCheckFunction): void {
    this.checks.set(name, check);
  }

  async runCheck(name: string): Promise<HealthCheckResult> {
    const check = this.checks.get(name);
    if (!check) {
      return {
        name,
        status: HealthStatus.UNHEALTHY,
        message: 'Check not registered',
        lastChecked: new Date().toISOString(),
      };
    }

    const start = Date.now();
    try {
      const result = await check();
      return {
        name,
        status: result.status,
        message: result.message,
        responseTime: Date.now() - start,
        lastChecked: new Date().toISOString(),
        details: result.details,
      };
    } catch (error) {
      return {
        name,
        status: HealthStatus.UNHEALTHY,
        message: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - start,
        lastChecked: new Date().toISOString(),
      };
    }
  }

  async runAllChecks(): Promise<SystemHealth> {
    const results = await Promise.all(
      Array.from(this.checks.keys()).map(name => this.runCheck(name))
    );

    const statuses = results.map(r => r.status);
    let overallStatus = HealthStatus.HEALTHY;
    if (statuses.includes(HealthStatus.UNHEALTHY)) {
      overallStatus = HealthStatus.UNHEALTHY;
    } else if (statuses.includes(HealthStatus.DEGRADED)) {
      overallStatus = HealthStatus.DEGRADED;
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime ? process.uptime() : 0,
      checks: results,
    };
  }
}
