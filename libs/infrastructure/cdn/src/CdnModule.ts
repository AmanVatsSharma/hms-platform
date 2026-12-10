import { Module } from '@nestjs/common';
import { ICdnProvider } from './cdn.provider.js';
import { CdnService } from './cdn.service.js';

export interface CdnModuleOptions {
  providerConfig?: import('./cdn.provider.js').CdnProviderConfig;
}

@Module({
  providers: [
    CdnService,
    {
      provide: ICdnProvider,
      useFactory: (options: CdnModuleOptions) => {
        if (options.providerConfig) {
          return (await import('./cdn.service.js')).createCdnProvider(options.providerConfig);
        }
        return {
          name: 'unconfigured',
          isConfigured: () => false,
          generateSignedUrl: async () => '',
          invalidateCache: async () => {},
          uploadFile: async () => ({ key: '', url: '', size: 0 }),
        } as ICdnProvider;
      },
      inject: [],
    },
  ],
  exports: [ICdnProvider, CdnService],
})
export class CdnModule {
  static forRoot(options: CdnModuleOptions = {}): typeof CdnModule {
    const moduleRef = CdnModule;
    (moduleRef as unknown as Record<string, CdnModuleOptions>).options = options;
    return moduleRef;
  }

  static options: CdnModuleOptions = {};
}
