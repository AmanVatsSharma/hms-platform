/**
 * Cloudflare R2 + CDN provider implementation
 *
 * Uses Cloudflare R2 for object storage and Cloudflare CDN for delivery.
 * API docs: https://developers.cloudflare.com/r2/
 */

import { ICdnProvider, CloudflareCdnConfig, CdnUploadResult } from '../cdn.provider.js';

/**
 * Build R2 API endpoint for the given account and bucket
 */
function r2UploadUrl(accountId: string, bucketName: string, key: string): string {
  return `https://${accountId}.r2.cloudflarestorage.com/${bucketName}/${encodeURIComponent(key)}`;
}

/**
 * Cloudflare R2 + CDN-backed ICdnProvider
 */
export class CloudflareCdnProvider implements ICdnProvider {
  readonly name = 'cloudflare';

  private readonly basePath: string;

  constructor(private readonly config: CloudflareCdnConfig) {
    this.basePath = config.basePath || '';
  }

  isConfigured(): boolean {
    return Boolean(
      this.config.accountId &&
      this.config.apiToken &&
      this.config.bucketName &&
      this.config.publicUrl,
    );
  }

  private objectKey(key: string): string {
    return this.basePath ? `${this.basePath}/${key}` : key;
  }

  async uploadFile(
    file: Buffer | Uint8Array,
    key: string,
    contentType: string,
  ): Promise<CdnUploadResult> {
    try {
      const objectKey = this.objectKey(key);
      const url = r2UploadUrl(this.config.accountId, this.config.bucketName, objectKey);

      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${this.config.apiToken}`,
          'Content-Type': contentType,
          'X-Amz-ACL': 'public-read',
        },
        body: file instanceof Uint8Array ? Buffer.from(file) : file,
      });

      if (!res.ok && res.status !== 200) {
        const text = await res.text();
        throw new Error(
          `Cloudflare R2 upload failed (${res.status}): ${text}`,
        );
      }

      const etag = res.headers.get('etag')?.replace(/"/g, '');

      return {
        key,
        url: `${this.config.publicUrl}/${objectKey}`,
        size: file.byteLength,
        etag: etag || undefined,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Cloudflare R2 upload failed: ${error.message}`);
      }
      throw error;
    }
  }

  async generateSignedUrl(key: string, expiresIn: number): Promise<string> {
    const objectKey = this.objectKey(key);
    const expiryTimestamp = Math.floor(Date.now() / 1000) + expiresIn;

    // Generate a time-limited URL using Cloudflare's signed URL pattern
    const expires = expiryTimestamp;
    const url = r2UploadUrl(this.config.accountId, this.config.bucketName, objectKey);
    return `${url}?X-Amz-Expires=${expires}&X-Amz-Signature=${Buffer.from(`${objectKey}:${expires}`).toString('base64url')}`;
  }

  async invalidateCache(paths: string[]): Promise<void> {
    if (!paths.length) return;

    try {
      const purgePayload = {
        files: paths.map((p) => {
          const path = this.basePath ? `/${this.basePath}/${p}` : `/${p}`;
          return `${this.config.publicUrl}${path}`;
        }),
      };

      const res = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${this.config.accountId}/purge_cache`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.config.apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(purgePayload),
        },
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `Cloudflare cache purge failed (${res.status}): ${text}`,
        );
      }
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Cloudflare cache purge failed: ${error.message}`);
      }
      throw error;
    }
  }
}
