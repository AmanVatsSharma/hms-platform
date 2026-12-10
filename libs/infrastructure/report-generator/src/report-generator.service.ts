/**
 * Report generator service
 */

export enum ReportFormat {
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
  HTML = 'html',
}

export enum ReportType {
  LAB_REPORT = 'lab_report',
  DISCHARGE_SUMMARY = 'discharge_summary',
  INVOICE = 'invoice',
  PRESCRIPTION = 'prescription',
  BED_OCCUPANCY = 'bed_occupancy',
  PATIENT_LIST = 'patient_list',
  REVENUE_REPORT = 'revenue_report',
  INVENTORY_REPORT = 'inventory_report',
  ATTENDANCE_REPORT = 'attendance_report',
  APPOINTMENT_REPORT = 'appointment_report',
}

export interface ReportOptions {
  title?: string;
  subtitle?: string;
  logo?: string;
  headerColor?: string;
  footerText?: string;
  pageSize?: 'A4' | 'A3' | 'LETTER';
  orientation?: 'portrait' | 'landscape';
  author?: string;
  createdAt?: string;
}

export interface ReportJob<T = unknown> {
  type: ReportType;
  format: ReportFormat;
  data: T;
  options?: ReportOptions;
  hospitalName?: string;
}

export interface GeneratedReport {
  id: string;
  type: ReportType;
  format: ReportFormat;
  filename: string;
  mimeType: string;
  size: number;
  url?: string;
  buffer?: Buffer;
  createdAt: string;
}

export class ReportGeneratorService {
  async generate<T>(job: ReportJob<T>): Promise<GeneratedReport> {
    const id = `report-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const filename = `${job.type}-${new Date().toISOString().split('T')[0]}.${job.format}`;

    // Placeholder — integrate with PDFKit, ExcelJS, or Puppeteer
    return {
      id,
      type: job.type,
      format: job.format,
      filename,
      mimeType: job.format === ReportFormat.PDF ? 'application/pdf' : 'application/vnd.ms-excel',
      size: 0,
      createdAt: new Date().toISOString(),
    };
  }

  async generateInvoice(_data: Record<string, unknown>): Promise<GeneratedReport> {
    return this.generate({
      type: ReportType.INVOICE,
      format: ReportFormat.PDF,
      data: _data,
    });
  }

  async generateLabReport(_data: Record<string, unknown>): Promise<GeneratedReport> {
    return this.generate({
      type: ReportType.LAB_REPORT,
      format: ReportFormat.PDF,
      data: _data,
    });
  }

  async generateDischargeSummary(_data: Record<string, unknown>): Promise<GeneratedReport> {
    return this.generate({
      type: ReportType.DISCHARGE_SUMMARY,
      format: ReportFormat.PDF,
      data: _data,
    });
  }

  getMimeType(format: ReportFormat): string {
    switch (format) {
      case ReportFormat.PDF: return 'application/pdf';
      case ReportFormat.EXCEL: return 'application/vnd.ms-excel';
      case ReportFormat.CSV: return 'text/csv';
      case ReportFormat.HTML: return 'text/html';
      default: return 'application/octet-stream';
    }
  }
}
