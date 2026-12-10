/**
 * Queue DTOs
 */

export interface AddJobDto<T = unknown> {
  queueName: string;
  jobName: string;
  data: T;
  options?: {
    priority?: number;
    delay?: number;
    attempts?: number;
  };
}

export interface JobResultDto {
  jobId: string;
  queueName: string;
  status: 'success' | 'failed';
  result?: unknown;
  error?: string;
  duration: number;
}
