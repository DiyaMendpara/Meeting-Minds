import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findByNamePartial(name: string, orgId: string): Promise<UserDocument | null> {
    if (!name || name.toLowerCase() === 'unassigned') return null;

    const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const safeName = escapeRegex(name);

    // 1. Exact match (case-insensitive)
    const exactMatch = await this.userModel.findOne({
      organizationId: orgId,
      name: { $regex: new RegExp(`^${safeName}$`, 'i') }
    }).exec();
    if (exactMatch) return exactMatch;

    // 2. Tokenized match (e.g., "John D." matches "John Doe")
    const tokens = name.trim().toLowerCase().split(/\s+/).filter(t => t.length > 1);
    if (tokens.length > 0) {
      const tokenMatch = await this.userModel.findOne({
        organizationId: orgId,
        $and: tokens.map(token => ({ name: { $regex: new RegExp(escapeRegex(token), 'i') } }))
      }).exec();
      if (tokenMatch) return tokenMatch;
    }

    // 3. Fallback to basic partial match
    return this.userModel.findOne({
      organizationId: orgId,
      name: { $regex: new RegExp(safeName, 'i') }
    }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findAllEmployees(orgId: string): Promise<UserDocument[]> {
    return this.userModel.find({ role: 'employee', organizationId: orgId }).sort({ name: 1 }).exec();
  }

  async findAll(orgId: string): Promise<UserDocument[]> {
    return this.userModel.find({ organizationId: orgId }).sort({ createdAt: -1 }).exec();
  }

  async findByResetToken(resetToken: string): Promise<UserDocument | null> {
    return this.userModel.findOne({
      resetToken,
      resetTokenExpiresAt: { $gt: new Date() },
    }).exec();
  }

  async create(userDto: any): Promise<UserDocument> {
    const createdUser = new this.userModel({
      ...userDto,
      email: userDto.email?.toLowerCase(),
    });
    return createdUser.save();
  }

  async updateByEmail(email: string, updates: Partial<User>): Promise<UserDocument | null> {
    return this.userModel
      .findOneAndUpdate({ email: email.toLowerCase() }, updates, { new: true })
      .exec();
  }

  async updateById(id: string, updates: Partial<User>): Promise<UserDocument | null> {
    return this.userModel.findByIdAndUpdate(id, updates, { new: true }).exec();
  }

  async upsertGoogleUser(profile: {
    email: string;
    name: string;
    googleId: string;
    avatarUrl?: string;
  }): Promise<UserDocument> {
    const existing = await this.findByEmail(profile.email);
    if (existing) {
      existing.name = existing.name || profile.name;
      existing.googleId = profile.googleId;
      existing.avatarUrl = profile.avatarUrl;
      existing.authProvider = 'google';
      existing.isActive = true;
      existing.status = 'active';
      existing.presenceStatus = 'online';
      existing.lastActiveAt = new Date();
      return existing.save();
    }

    return this.create({
      name: profile.name,
      email: profile.email,
      googleId: profile.googleId,
      avatarUrl: profile.avatarUrl,
      authProvider: 'google',
      role: 'employee',
      isActive: true,
      status: 'active',
      presenceStatus: 'online',
      lastActiveAt: new Date(),
    });
  }

  async updatePresence(email: string, presenceStatus: 'online' | 'away' | 'offline'): Promise<UserDocument | null> {
    return this.userModel
      .findOneAndUpdate(
        { email: email.toLowerCase() },
        { presenceStatus, lastActiveAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async applyScore(email: string, scoreDelta: number, completedOnTimeDelta = 0, overdueDelta = 0): Promise<UserDocument | null> {
    return this.userModel
      .findOneAndUpdate(
        { email: email.toLowerCase() },
        {
          $inc: {
            score: scoreDelta,
            completedOnTimeCount: completedOnTimeDelta,
            overdueCount: overdueDelta,
          },
        },
        { new: true },
      )
      .exec();
  }
}
