
import * as argon2 from 'argon2';
import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes, randomUUID } from 'node:crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // Generate and store a refresh token
  private async createRefreshToken(userId: string) {
    const tokenId = randomUUID();
    const secret = randomBytes(32).toString('base64url');

    const tokenHash = await argon2.hash(secret);

    const expiresAt = new Date(
      Date.now() + 14 * 24 * 60 * 60 * 1000,
    );

    await this.prisma.refreshToken.create({
      data: {
        id: tokenId,
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return `${tokenId}.${secret}`;
  }

  // Generate an access token
  private async createAccessToken(
    userId: string,
    email: string,
    companyId: string,
  ) {
    return this.jwtService.signAsync({
      sub: userId,
      email,
      companyId,
    });
  }

  // Login
  async login(body: {
    companyCode: string;
    email: string;
    password: string;
  }) {
    const company = await this.prisma.company.findUnique({
      where: { code: body.companyCode },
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

    const accessToken = await this.createAccessToken(
      user.id,
      user.email,
      company.id,
    );

    const refreshToken = await this.createRefreshToken(user.id);

    return {
      message: 'Login successful',
      accessToken,
      refreshToken,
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

  // Refresh access and refresh tokens
  async refresh(rawToken: string) {
    if (!rawToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    const [tokenId, secret, ...extra] = rawToken.split('.');

    if (!tokenId || !secret || extra.length > 0) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { id: tokenId },
      include: {
        user: {
          include: { company: true },
        },
      },
    });

    if (!storedToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isValid = await argon2.verify(
      storedToken.tokenHash,
      secret,
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Detect reuse of an old token
    if (storedToken.revokedAt) {
      await this.revokeAllRefreshTokens(storedToken.userId);
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    if (storedToken.expiresAt <= new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = storedToken.user;

    if (!user.isActive || user.isLocked || !user.company.isActive) {
      throw new UnauthorizedException('User is not authorized');
    }

    // Create replacement token details
    const newTokenId = randomUUID();
    const newSecret = randomBytes(32).toString('base64url');
    const newTokenHash = await argon2.hash(newSecret);

    const now = new Date();

    const newExpiresAt = new Date(
      now.getTime() + 14 * 24 * 60 * 60 * 1000,
    );

    // Revoke old token and save the new token together
    const rotated = await this.prisma.$transaction(async (tx) => {
      const result = await tx.refreshToken.updateMany({
        where: {
          id: tokenId,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: { revokedAt: now },
      });

      if (result.count !== 1) {
        return false;
      }

      await tx.refreshToken.create({
        data: {
          id: newTokenId,
          userId: user.id,
          tokenHash: newTokenHash,
          expiresAt: newExpiresAt,
        },
      });

      return true;
    });

    if (!rotated) {
      throw new UnauthorizedException('Refresh token is no longer valid');
    }

    const accessToken = await this.createAccessToken(
      user.id,
      user.email,
      user.companyId,
    );

    return {
      accessToken,
      refreshToken: `${newTokenId}.${newSecret}`,
      tokenType: 'Bearer',
      expiresIn: 900,
    };
  }

  // Revoke all refresh tokens belonging to a user
  private async revokeAllRefreshTokens(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

    // Logout and revoke refresh token
  async logout(rawToken: string) {
    if (!rawToken) {
      return { message: 'Logged out successfully' };
    }

    const [tokenId, secret] = rawToken.split('.');

    if (!tokenId || !secret) {
      return { message: 'Logged out successfully' };
    }

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { id: tokenId },
    });

    if (!storedToken || storedToken.revokedAt) {
      return { message: 'Logged out successfully' };
    }

    const isValid = await argon2.verify(
      storedToken.tokenHash,
      secret,
    );

    if (isValid) {
      await this.prisma.refreshToken.updateMany({
        where: {
          id: tokenId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    return { message: 'Logged out successfully' };
  }



  // Forgot password
  async forgotPassword(body: {
    companyCode: string;
    email: string;
  }) {
    const genericMessage =
      'If an account exists with these details, password reset instructions will be sent.';

    const company = await this.prisma.company.findUnique({
      where: { code: body.companyCode },
    });

    if (!company || !company.isActive) {
      return { message: genericMessage };
    }

    const user = await this.prisma.user.findUnique({
      where: {
        companyId_email: {
          companyId: company.id,
          email: body.email,
        },
      },
    });

    if (!user || !user.isActive) {
      return { message: genericMessage };
    }

    const tokenId = randomUUID();
    const secret = randomBytes(32).toString('base64url');

    const tokenHash = await argon2.hash(secret, {
      type: argon2.argon2id,
    });

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + 15 * 60 * 1000,
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: { usedAt: now },
      });

      await tx.passwordResetToken.create({
        data: {
          id: tokenId,
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });
    });

    // Internal use only. Do not expose this token in API responses.
    return {
      message: genericMessage,
      resetToken: `${tokenId}.${secret}`,
    };
  }

  // Reset password
  async resetPassword(body: {
    token: string;
    newPassword: string;
  }) {
    if (!body.newPassword || body.newPassword.length < 12) {
      throw new BadRequestException(
        'Password must contain at least 12 characters',
      );
    }

    const [tokenId, secret, ...extra] = body.token.split('.');

    if (!tokenId || !secret || extra.length > 0) {
      throw new UnauthorizedException(
        'Invalid or expired reset token',
      );
    }

    const resetToken =
      await this.prisma.passwordResetToken.findUnique({
        where: { id: tokenId },
      });

    if (
      !resetToken ||
      resetToken.usedAt ||
      resetToken.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException(
        'Invalid or expired reset token',
      );
    }

    const isValid = await argon2.verify(
      resetToken.tokenHash,
      secret,
    );

    if (!isValid) {
      throw new UnauthorizedException(
        'Invalid or expired reset token',
      );
    }

    const newPasswordHash = await argon2.hash(
      body.newPassword,
      { type: argon2.argon2id },
    );

    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const result = await tx.passwordResetToken.updateMany({
        where: {
          id: tokenId,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (result.count !== 1) {
        throw new UnauthorizedException(
          'Invalid or expired reset token',
        );
      }

      await tx.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash: newPasswordHash },
      });

      await tx.refreshToken.updateMany({
        where: {
          userId: resetToken.userId,
          revokedAt: null,
        },
        data: { revokedAt: now },
      });
    });

    return {
      message: 'Password reset successfully',
    };
  }



  // Get logged-in user details
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: true,
        userRoles: {
          include: {
            role: {
              include: {
                roleGrants: {
                  include: { grant: true },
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

    const roles = user.userRoles.map(
      (userRole) => userRole.role.name,
    );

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
