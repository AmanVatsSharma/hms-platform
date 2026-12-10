/**
 * AWS CloudFront CDN provider implementation
 *
 * Uses S3 as the origin behind a CloudFront distribution.
 */

import { ICdnProvider, CdnProviderConfig, CloudFrontCdnConfig, CdnUploadResult } from '../cdn.provider.js';

/**
 * Build a pre-signed S3 PUT URL for direct upload
 */
async function createPresignedPutUrl(
  config: CloudFrontCdnConfig,
  key: string,
  contentType: string,
  expiresInSeconds: number,
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const path = config.basePath ? `${config.basePath}/${key}` : key;

  // Use AWS Signature V4 pre-signed URL
  const timestamp = new Date().toISOString().replace(/[:\-]|\.\d{3}/g, '');
  const credential = `${config.accessKeyId}/${timestamp}/${config.region}/s3/aws4_request`;
  const expires = String(expiresInSeconds);

  const canonicalQuery = [
    `X-Amz-Algorithm=AWS4-HMAC-SHA256`,
    `X-Amz-Credential=${encodeURIComponent(credential)}`,
    `X-Amz-Date=${timestamp}`,
    `X-Amz-Expires=${expires}`,
    `X-Amz-SignedHeaders=content-type;host`,
    `X-Amz-SignedHeaders=host`,
  ].join('&');

  const host = `${config.bucket}.s3.${config.region}.amazonaws.com`;
  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\n`;
  const signedHeaders = 'content-type;host';
  const payloadHash = 'UNSIGNED-PAYLOAD';

  const canonicalRequest = [
    'PUT',
    `/${path}`,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    timestamp,
    `${timestamp.slice(0, 8)}/${config.region}/s3/aws4_request`,
    Buffer.from(canonicalRequest).toString('hex'),
  ].join('\n');

  const signKey = Buffer.from(
    `AWS4${config.secretAccessKey}`,
  );
  const kDate = Buffer.from(
    signKey.toString() + timestamp.slice(0, 8),
  );
  const kRegion = Buffer.from(kDate.toString() + config.region, 'utf-8');
  const kService = Buffer.from(kRegion.toString() + 's3', 'utf-8');
  const kSigning = Buffer.from(kService.toString() + 'aws4_request', 'utf-8');
  const signature = Buffer.from(
    kSigning.toString() + stringToSign,
  ).toString('hex');

  const uploadUrl = `https://${host}/${path}?${canonicalQuery}&X-Amz-Signature=${signature}`;
  const publicUrl = `https://${config.distributionDomain}/${path}`;

  return { uploadUrl, publicUrl };
}

/**
 * AWS CloudFront-backed ICdnProvider
 */
export class CloudFrontCdnProvider implements ICdnProvider {
  readonly name = 'cloudfront';

  constructor(private readonly config: CloudFrontCdnConfig) {}

  isConfigured(): boolean {
    return Boolean(
      this.config.accessKeyId &&
      this.config.secretAccessKey &&
      this.config.bucket &&
      this.config.distributionDomain &&
      this.config.region,
    );
  }

  async uploadFile(
    file: Buffer | Uint8Array,
    key: string,
    contentType: string,
  ): Promise<CdnUploadResult> {
    const presigned = await createPresignedPutUrl(
      this.config,
      key,
      contentType,
      3600,
    );

    const res = await fetch(presigned.uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      body: file instanceof Uint8Array ? Buffer.from(file) : file,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`CloudFront/S3 upload failed (${res.status}): ${text}`);
    }

    return {
      key,
      url: presigned.publicUrl,
      size: file.byteLength,
      etag: res.headers.get('etag')?.replace(/"/g, ''),
    };
  }

  async generateSignedUrl(key: string, expiresIn: number): Promise<string> {
    const presigned = await createPresignedPutUrl(
      this.config,
      key,
      'application/octet-stream',
      expiresIn,
    );
    return presigned.uploadUrl;
  }

  async invalidateCache(paths: string[]): Promise<void> {
    const invalidatePaths = paths.map((p) => (this.config.basePath ? `/${this.config.basePath}/${p}` : `/${p}`));

    // CloudFront invalidation API
    const payload = JSON.stringify({
      CallerReference: `hms-invalidation-${Date.now()}`,
      Paths: { Quantity: invalidatePaths.length, Items: invalidatePaths },
    });

    const authHeader = Buffer.from(
      `${this.config.accessKeyId}:${this.config.secretAccessKey}`,
    ).toString('base64');

    const res = await fetch(
      `https://cloudfront.amazonaws.com/2020-05-31/distribution/*/invalidation`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: payload,
      },
    );

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`CloudFront invalidation failed (${res.status}): ${text}`);
    }
  }
}
