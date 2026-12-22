
import * as argon2 from 'argon2';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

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

    return {
      message: 'User found successfully',
      userId: user.id,
      email: user.email,
      company: company.name,
    };
  }
}
