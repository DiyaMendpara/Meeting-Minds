import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';


type SocialProfile = {
  email: string;
  name: string;
  googleId: string;
  avatarUrl?: string;
};

import { Organization, OrganizationDocument } from '../admin/schemas/organization.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private readonly notificationsService: NotificationsService,
    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,
  ) {}

  async validateUser(email: string, pass: string, name?: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account is inactive. Please contact an admin.');
    }

    /* 
    // Check name for employees - Removed as regular login form only has email/password
    if (user.role === 'employee') {
      if (!name) {
        throw new UnauthorizedException('Please provide your full name to log in.');
      }
      if (user.name.trim().toLowerCase() !== name.trim().toLowerCase()) {
        throw new UnauthorizedException('Employee name does not match our records.');
      }
    }
    */

    if (user.authProvider === 'google' && !user.password) {
      throw new UnauthorizedException('Use Google sign-in for this account.');
    }

    if (user && user.password) {
      const isMatch = await bcrypt.compare(pass, user.password);
      if (isMatch) {
        user.presenceStatus = 'online';
        user.lastActiveAt = new Date();
        await user.save();
        const { password, ...result } = user.toObject();
        return result;
      }
    }
    return null;
  }

  async login(user: any) {
    const payload = { 
      email: user.email, 
      sub: user._id || user.id, 
      role: user.role,
      organizationId: user.organizationId 
    };

    let organizationName = '';
    if (user.organizationId) {
      const org = await this.organizationModel.findById(user.organizationId).exec();
      organizationName = org?.organizationName || '';
    }

    return {
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName,
        isActive: user.isActive,
        status: user.status,
        presenceStatus: user.presenceStatus || 'online',
        lastActiveAt: user.lastActiveAt,
        score: user.score || 0,
        avatarUrl: user.avatarUrl,
      },
      token: this.jwtService.sign(payload),
    };
  }

  async signup(signupDto: any) {
    console.log('Signup attempt for email:', signupDto.email);
    this.validateEmail(signupDto.email);
    this.validatePassword(signupDto.password);
    
    const existingUser = await this.usersService.findByEmail(signupDto.email);
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    await this.verifyCaptchaToken(signupDto.captchaToken);

    const hashedPassword = await bcrypt.hash(signupDto.password, 12);
    const role = signupDto.role || 'employee';

    let organizationId = signupDto.organizationId;
    const orgName = signupDto.organizationName?.trim();

    if (role === 'admin') {
      if (!orgName) {
        throw new BadRequestException('Organization name is required for administrators');
      }

      const existingOrg = await this.organizationModel.findOne({ 
        name: { $regex: new RegExp(`^${orgName}$`, 'i') } 
      }).exec();

      if (existingOrg) {
        throw new BadRequestException('An organization with this name already exists. Please choose a different name.');
      }

      const newOrg = await new this.organizationModel({
        orgId: `ORG-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        organizationName: orgName,
        email: signupDto.email.trim().toLowerCase(),
        name: orgName,
      }).save();
      organizationId = newOrg._id.toString();
    }

    const newUser = await this.usersService.create({
      name: signupDto.name?.trim(),
      email: signupDto.email.trim().toLowerCase(),
      password: hashedPassword,
      isActive: true,
      status: 'active',
      role,
      organizationId,
      presenceStatus: 'online',
      lastActiveAt: new Date(),
      authProvider: 'local',
    });

    return this.login(newUser);
  }

  async loginWithCredentials(loginDto: any) {
    this.validateEmail(loginDto.email);
    if (!loginDto.password?.trim()) {
      throw new BadRequestException('Password is required');
    }
    await this.verifyCaptchaToken(loginDto.captchaToken);

    const user = await this.validateUser(loginDto.email, loginDto.password, loginDto.name);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.login(user);
  }

  async activateAccount(email: string, password: string) {
    this.validateEmail(email);
    this.validatePassword(password);

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    user.password = await bcrypt.hash(password, 12);
    user.isActive = true;
    user.status = 'active';
    user.presenceStatus = 'away';
    await user.save();
    return { success: true };
  }

  async forgotPassword(email: string, captchaToken?: string) {
    this.validateEmail(email);
    await this.verifyCaptchaToken(captchaToken);
    const user = await this.usersService.findByEmail(email);
    console.log('[ForgotPassword] User found:', !!user);
    if (!user) {
      return { success: true };
    }

    const resetToken = randomBytes(24).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
    await user.save();

const resetUrl = `${this.getFrontendBaseUrl()}/reset-password?token=${encodeURIComponent(resetToken)}`;

await this.notificationsService.create({
  to: email,
  subject: 'Reset your Meeting Minds password',
  body: `Click the Reset Password button to securely reset your password:\n\n${resetUrl}\n\nThis link expires in 30 minutes and can only be used once.`,
  type: 'password-reset',
});

return { success: true };
  }

  async resetPassword(resetToken: string, password: string) {
    this.validatePassword(password);
    const user = await this.usersService.findByResetToken(resetToken);

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetToken = undefined;
    user.resetTokenExpiresAt = undefined;
    await user.save();
    return { success: true };
  }

  async checkInviteStatus(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return { exists: false, isActive: false };
    }
    return { exists: true, isActive: user.isActive };
  }

  async updatePresence(email: string, presenceStatus: 'online' | 'away' | 'offline') {
    this.validateEmail(email);
    const user = await this.usersService.updatePresence(email, presenceStatus);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return { success: true, presenceStatus: user.presenceStatus, lastActiveAt: user.lastActiveAt };
  }

  async changePassword(email: string, currentPassword: string, newPassword: string) {
    this.validatePassword(newPassword);

    const user = await this.usersService.findByEmail(email);
    if (!user || !user.password) {
      throw new BadRequestException('Cannot change password for this account');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    return { success: true };
  }

  getFrontendBaseUrl() {
    return this.configService.get<string>('FRONTEND_BASE_URL') || 'http://localhost:5173';
  }

  async beginGoogleAuth(intent = 'login') {
    const frontendBaseUrl = this.configService.get<string>('FRONTEND_BASE_URL') || 'http://localhost:5173';
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const redirectUri = this.configService.get<string>('GOOGLE_REDIRECT_URI') || 'http://localhost:3000/api/auth/google/callback';
    
    // Ensure intent is valid
    const finalIntent = (intent === 'signup' || intent === 'login') ? intent : 'login';
    const state = Buffer.from(JSON.stringify({ intent: finalIntent })).toString('base64url');

    if (!clientId) {
      throw new BadRequestException('Google Login is not configured on the server.');
    }

    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    url.searchParams.set('prompt', finalIntent === 'signup' ? 'select_account consent' : 'select_account');
    return url.toString();
  }

  async completeGoogleAuth(code?: string, state?: string) {
    const frontendBaseUrl = this.configService.get<string>('FRONTEND_BASE_URL') || 'http://localhost:5173';
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    const redirectUri = this.configService.get<string>('GOOGLE_REDIRECT_URI') || 'http://localhost:3000/api/auth/google/callback';

    let intent = 'login';
    if (state) {
      try {
        const parsedState = JSON.parse(Buffer.from(state, 'base64url').toString());
        intent = parsedState.intent || 'login';
      } catch (e) {
        console.error('Failed to parse Google OAuth state:', e);
      }
    }

    if (!clientId || !clientSecret || !code) {
      throw new BadRequestException('Google authentication failed: missing credentials or code.');
    }

    try {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!tokenResponse.ok) {
        const errorData = await tokenResponse.text();
        console.error('Google token exchange failed:', errorData);
        throw new BadRequestException('Google token exchange failed. Check your credentials and redirect URI.');
      }

      const tokenData = await tokenResponse.json() as { access_token: string };
      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      if (!profileResponse.ok) {
        console.error('Google profile fetch failed');
        throw new BadRequestException('Google profile fetch failed');
      }

      const profile = await profileResponse.json() as {
        email: string;
        name: string;
        id: string;
        picture?: string;
      };

      const authResponse = await this.handleGoogleProfile({
        email: profile.email,
        name: profile.name,
        googleId: profile.id,
        avatarUrl: profile.picture,
      }, intent);

      return this.buildFrontendAuthRedirect(frontendBaseUrl, authResponse);
    } catch (error) {
      console.error('Google Auth Error:', error);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('An error occurred during Google authentication');
    }
  }

  private async handleGoogleProfile(profile: SocialProfile, intent = 'login') {
    let user = await this.usersService.findByEmail(profile.email);
    
    if (!user) {
      throw new UnauthorizedException(
        'Account not found. Registration via Google is disabled. Please sign up manually or contact your administrator.'
      );
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException(
        'Your account is not yet activated. Please follow the link in your invitation email to set your password first.'
      );
    }

    // Existing and active user - link Google if not already linked and log in
    user = await this.usersService.upsertGoogleUser(profile);

    return this.login(user);
  }

  private buildFrontendAuthRedirect(frontendBaseUrl: string, authResponse: Awaited<ReturnType<AuthService['login']>>) {
    const userPayload = Buffer.from(JSON.stringify(authResponse.user)).toString('base64url');
    const loginUrl = new URL('/login', frontendBaseUrl);
    loginUrl.searchParams.set('token', authResponse.token);
    loginUrl.searchParams.set('user', userPayload);
    return loginUrl.toString();
  }

  private validateEmail(email: string) {
    if (!email?.trim()) {
      throw new BadRequestException('Email is required');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new BadRequestException('Enter a valid email address');
    }
  }

  private validatePassword(password: string) {
    if (!password) {
      throw new BadRequestException('Password is required');
    }

    if (/\s/.test(password)) {
      throw new BadRequestException('Password cannot contain spaces');
    }

    if (password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      throw new BadRequestException('Password must contain at least one uppercase letter');
    }

    if (!/\d/.test(password)) {
      throw new BadRequestException('Password must contain at least one digit');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      throw new BadRequestException('Password must contain at least one special character (e.g. !@#$% or .)');
    }
  }

  private async verifyCaptchaToken(token?: string) {
    const recaptchaSecret = this.configService.get<string>('GOOGLE_RECAPTCHA_SECRET');
    
    if (!recaptchaSecret) {
      this.logger.warn('⚠️ CRITICAL SECURITY WARNING: GOOGLE_RECAPTCHA_SECRET is not configured. CAPTCHA verification is being bypassed. This is insecure for production environments.');
      return true;
    }

    if (!token) {
      throw new BadRequestException('Please confirm the captcha checkbox');
    }

    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: recaptchaSecret,
        response: token,
      }),
    });

    const data = await response.json() as { success: boolean; 'error-codes'?: string[] };
    if (!data.success) {
      console.error('Google reCAPTCHA verification failed:', data['error-codes']);
      throw new BadRequestException('Captcha validation failed');
    }

    return true;
  }
}
