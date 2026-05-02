import { Controller, Post, Body, Get, Query, Res, UseGuards, Req } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, SignupDto, ChangePasswordDto } from './dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.loginWithCredentials(loginDto);
  }

  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  @Post('activate')
  async activate(@Body('email') email: string, @Body('password') password: string) {
    return this.authService.activateAccount(email, password);
  }

  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string, @Body('captchaToken') captchaToken?: string) {
    return this.authService.forgotPassword(email, captchaToken);
  }

  @Post('reset-password')
  async resetPassword(@Body('token') token: string, @Body('password') password: string) {
    return this.authService.resetPassword(token, password);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(@Req() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.email, dto.currentPassword, dto.newPassword);
  }

  @Post('presence')
  @UseGuards(JwtAuthGuard)
  async updatePresence(@Req() req: any, @Body('presenceStatus') presenceStatus: 'online' | 'away' | 'offline') {
    return this.authService.updatePresence(req.user.email, presenceStatus);
  }

  @Get('invite-status')
  async getInviteStatus(@Query('email') email: string) {
    return this.authService.checkInviteStatus(email);
  }

  @Get('google')
  async googleAuth(@Query('intent') intent: string, @Res() res: Response) {
    const redirectUrl = await this.authService.beginGoogleAuth(intent);
    return res.redirect(redirectUrl);
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string, 
    @Query('state') state: string, 
    @Query('error') error: string,
    @Res() res: Response
  ) {
    if (error) {
      const frontendBaseUrl = this.authService.getFrontendBaseUrl();
      return res.redirect(`${frontendBaseUrl}/login?error=${encodeURIComponent(error)}`);
    }
    const redirectUrl = await this.authService.completeGoogleAuth(code, state);
    return res.redirect(redirectUrl);
  }
}
