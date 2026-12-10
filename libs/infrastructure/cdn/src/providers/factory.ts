/**
 * CDN Provider Factory
 *
 * Registers and resolves CDN provider implementations.
 */

import { Injectable } from '@nestjs/common';
import { CdnProvider, CdnProviderType, CdnModuleOptions } from '../cdn.provider.js';
import { CloudfrontProvider } from './cloudfront.provider.js';
import { CloudflareProvider } from './cloudflare.provider.js';

@Injectable()
export class CdnProviderFactory {
  private providers: Map<CdnProviderType, CdnProvider> = new Map();

  register(type: CdnProviderType, provider: CdnProvider): void {
    this.providers.set(type, provider);
  }

  get(type: CdnProviderType): CdnProvider {
    const provider = this.providers.get(type);
    if (!provider) {
      throw new Error(
        `CDN provider "${type}" is not registered. ` +
        `Call register() during module initialization.`,
      );
    }
    return provider;
  }

  has(type: CdnProviderType): boolean {
    return this.providers.has(type);
  }

  initialize(options: {
    provider: CdnProviderType;
    cloudfront?: {
      distributionDomain: string;
      privateKey: string;
      keyPairId: string;
      defaultExpiresIn?: string;
    };
    cloudflare?: {
      accountId: string;
      apiToken: string;
      bucketName: string;
      publicUrl: string;
      defaultExpiresIn?: string;
    };
  }): void {
    switch (options.provider) {
      case 'cloudfront':
        if (options.cloudfront) {
          this.register('cloudfront', new CloudfrontProvider(
            options.cloudfront.distributionDomain,
            options.cloudfront.privateKey,
            options.cloudfront.keyPairId,
            options.cloudfront.defaultExpiresIn,
          ));
        }
        break;

      case 'cloudflare':
        if (options.cloudflare) {
          this.register('cloudflare', new CloudflareProvider(
            options.cloudflare.accountId,
            options.cloudflare.apiToken,
            options.cloudflare.bucketName,
            options.cloudflare.publicUrl,
            options.cloudflare.defaultExpiresIn,
          ));
        }
        break;

      default:
        throw new Error(`Unknown CDN provider type: ${options.provider}`);
    }
  }
}
