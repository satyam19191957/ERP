
import * as argon2 from 'argon2';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(body: {
    companyCode: string;
    email: string;
    password: string;
  }) {
    const company = await this.prisma.company.findUnique({
      where: {
        code: body.companyCode,
      },
    });

    if (!company || !company.isActive) {
      throw new UnauthorizedException('Invalid login credentials');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        companyId_email: {
          companyId: company.id,
          email: body.email,
        },
      },
    });

    if (!user || !user.isActive || user.isLocked) {
      throw new UnauthorizedException('Invalid login credentials');
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      body.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid login credentials');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      companyId: company.id,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Login successful',
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 900,
      user: {
        id: user.id,
        email: user.email,
        companyId: company.id,
        company: company.name,
      },
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        company: true,
        userRoles: {
          include: {
            role: {
              include: {
                roleGrants: {
                  include: {
                    grant: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (
      !user ||
      !user.isActive ||
      user.isLocked ||
      !user.company.isActive
    ) {
      throw new UnauthorizedException('User is not authorized');
    }

    const roles = user.userRoles.map((userRole) => userRole.role.name);

    const permissions = [
      ...new Set(
        user.userRoles.flatMap((userRole) =>
          userRole.role.roleGrants.map(
            (roleGrant) => roleGrant.grant.code,
          ),
        ),
      ),
    ];

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      company: {
        id: user.company.id,
        name: user.company.name,
        code: user.company.code,
      },
      roles,
      permissions,
    };
  }
}
