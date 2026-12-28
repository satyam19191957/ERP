
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { REQUIRED_GRANTS_KEY } from '../decorators/require-grants.decorator.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredGrants = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_GRANTS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredGrants || requiredGrants.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.userId || !user?.companyId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const dbUser = await this.prisma.user.findFirst({
      where: {
        id: user.userId,
        companyId: user.companyId,
        isActive: true,
        isLocked: false,
        company: {
          isActive: true,
        },
      },
      select: {
        userRoles: {
          select: {
            role: {
              select: {
                roleGrants: {
                  select: {
                    grant: {
                      select: {
                        code: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!dbUser) {
      throw new UnauthorizedException('User is not authorized');
    }

    const userGrants = new Set(
      dbUser.userRoles.flatMap((userRole) =>
        userRole.role.roleGrants.map(
          (roleGrant) => roleGrant.grant.code,
        ),
      ),
    );

    const hasPermission = requiredGrants.every((grant) =>
      userGrants.has(grant),
    );

    if (!hasPermission) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
