import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentHospital = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request['hospitalId'] || request['user']?.hospitalId;
  },
);
