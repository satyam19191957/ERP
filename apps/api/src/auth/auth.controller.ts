
import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Res,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { PermissionsGuard } from './guards/permissions.guard';
import { RequireGrants } from './decorators/require-grants.decorator';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 900000 } })
  @UseGuards(ThrottlerGuard)
  async login(
  @Body() body: LoginDto,
  @Res({ passthrough: true }) response: Response,
  ) {

    const result = await this.authService.login(body);

    const { refreshToken, ...responseBody } = result;

  response.cookie('erp_refresh', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: 14 * 24 * 60 * 60 * 1000,
  });

  return responseBody;
}

  @Post('refresh')
  async refresh(
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
  ) {
    const refreshToken = request.cookies?.erp_refresh;

    const result = await this.authService.refresh(refreshToken);

  response.cookie('erp_refresh', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: 14 * 24 * 60 * 60 * 1000,
  });

  return {
    accessToken: result.accessToken,
    tokenType: result.tokenType,
    expiresIn: result.expiresIn,
  };
}

  @Post('logout')
  async logout(
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
  )  {
    const refreshToken = request.cookies?.erp_refresh;

    const result = await this.authService.logout(refreshToken);

  response.clearCookie('erp_refresh', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
  });

  return result;
}


  @Post('forgot-password')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 10, ttl: 900000 } })
  @UseGuards(ThrottlerGuard)
  async forgotPassword(
    @Body() body: ForgotPasswordDto,
  ) {
    const result = await this.authService.forgotPassword(body);

    // Never expose the reset token in the API response.
    return {
      message: result.message,
    };
  }


  @Post('reset-password')
  async resetPassword(
    @Body() body: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(body);
  }


  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser('userId') userId: string) {
    return this.authService.getMe(userId);
  }

  @Get('test-finance')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  //@RequireGrants('nonexistent:permission') //Expected result: 403 Forbidden
  @RequireGrants('finance:post')  //Expected result: 200 OK
  testFinance() {
    return {
      message: 'Finance permission granted',
    };
  }
}
