
import { Controller, Get, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequireGrants } from '../auth/decorators/require-grants.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('api/v1/sales')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SalesController {
  @Get()
  @RequireGrants('sales:operate')
  getSales(@CurrentUser('userId') userId: string) {
    return {
      message: 'Sales module accessed successfully',
      userId,
    };
  }
}
