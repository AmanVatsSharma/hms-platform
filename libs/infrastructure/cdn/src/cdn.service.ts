/**
 * CDN Service
 *
 * Provides high-level CDN operations: upload, signed URLs, and cache
 * invalidation. The active provider is resolved at construction time from
 * the supplied configuration.
 */

import { ICdnProvider, CdnProviderConfig, CdnUploadResult } from './cdn.provider.js';
import { CloudFrontCdnProvider } from './providers/cloudfront.provider.js';
import { CloudflareCdnProvider } from './providers/cloudflare.provider.js';

export interface CdnServiceOptions {
  providerConfig: CdnProviderConfig;
}

/**
 * Create the appropriate ICdnProvider from config
 */
export function createCdnProvider(config: CdnProviderConfig): ICdnProvider {
  switch (config.provider) {
    case 'cloudfront':
      return new CloudFrontCdnProvider(config);
    case 'cloudflare':
      return new CloudflareCdnProvider(config);
    default:
      throw new Error(`Unsupported CDN provider: ${(config as { provider: string }).provider}`);
  }
}

/**
 * High-level CDN service
 */
export class CdnService {
  private readonly provider: ICdnProvider;

  constructor(private readonly options: CdnServiceOptions) {
    this.provider = createCdnProvider(options.providerConfig);
  }

  /**
   * Upload a file to the CDN
   */
  async uploadFile(file: Buffer | Uint8Array, key: string, contentType: string): Promise<CdnUploadResult> {
    return this.provider.uploadFile(file, key, contentType);
  }

  /**
   * Generate a signed URL for downloading or uploading a CDN resource
   */
  async generateSignedUrl(key: string, expiresIn: number): Promise<string> {
    return this.provider.generateSignedUrl(key, expiresIn);
  }

  /**
   * Invalidate CDN cache for the given resource paths
   */
  async invalidateCache(paths: string[]): Promise<void> {
    return this.provider.invalidateCache(paths);
  }

  /**
   * The active provider name
   */
  get providerName(): string {
    return this.provider.name;
  }
}
