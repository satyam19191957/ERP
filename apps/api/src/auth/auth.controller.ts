
import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { PermissionsGuard } from './guards/permissions.guard';
import { RequireGrants } from './decorators/require-grants.decorator';

@Controller('api/v1/auth')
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
  //@RequireGrants('nonexistent:permission') //Expected result: 403 Forbidden
  @RequireGrants('finance:post')  //Expected result: 200 OK
  testFinance() {
    return {
      message: 'Finance permission granted',
    };
  }
}
