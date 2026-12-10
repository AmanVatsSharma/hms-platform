/**
 * CDN Provider Abstraction
 *
 * Provides a multi-provider interface for content delivery with support for
 * AWS CloudFront and Cloudflare R2 + CDN implementations.
 */

/**
 * Result of a CDN upload operation
 */
export interface CdnUploadResult {
  key: string;
  url: string;
  size: number;
  etag?: string;
}

/**
 * Configuration for an AWS CloudFront CDN provider
 */
export interface CloudFrontCdnConfig {
  provider: 'cloudfront';
  distributionDomain: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  bucket: string;
  basePath?: string;
}

/**
 * Configuration for a Cloudflare R2 + CDN provider
 */
export interface CloudflareCdnConfig {
  provider: 'cloudflare';
  accountId: string;
  apiToken: string;
  bucketName: string;
  publicUrl: string;
  basePath?: string;
}

/**
 * Discriminated union of all CDN provider configs
 */
export type CdnProviderConfig = CloudFrontCdnConfig | CloudflareCdnConfig;

/**
 * Abstract CDN provider interface
 *
 * Implementations handle file storage and CDN delivery through a specific
 * cloud provider.
 */
export interface ICdnProvider {
  /**
   * Generate a signed URL for a CDN resource
   */
  generateSignedUrl(key: string, expiresIn: number): Promise<string>;

  /**
   * Invalidate CDN cache for the given paths
   */
  invalidateCache(paths: string[]): Promise<void>;

  /**
   * Upload a file to CDN storage
   */
  uploadFile(
    file: Buffer | Uint8Array,
    key: string,
    contentType: string,
  ): Promise<CdnUploadResult>;

  /**
   * The provider name (e.g. 'cloudfront', 'cloudflare')
   */
  readonly name: string;

  /**
   * Whether this provider is fully configured and ready to use
   */
  isConfigured(): boolean;
}
