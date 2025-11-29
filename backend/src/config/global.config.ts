import { ConfigModuleOptions } from '@nestjs/config';

export const globalConfig: ConfigModuleOptions = {
  isGlobal: true,
  load: []
};
