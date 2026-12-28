
import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { PermissionsGuard } from './guards/permissions.guard.js';
import { RequireGrants } from './decorators/require-grants.decorator.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser('userId') userId: string) {
    return this.authService.getMe(userId);
  }

  @Get('test-finance')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireGrants('finance:post')
  testFinance() {
    return {
      message: 'Finance permission granted',
    };
  }
}
