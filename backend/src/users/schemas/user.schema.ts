import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  password?: string;

  @Prop({ enum: ['admin', 'employee'], default: 'employee' })
  role: string;

  @Prop({ default: false })
  isActive: boolean;

  @Prop({ enum: ['local', 'google'], default: 'local' })
  authProvider: string;

  @Prop()
  googleId?: string;

  @Prop()
  jobTitle?: string;

  @Prop({ enum: ['active', 'inactive'], default: 'inactive' })
  status: string;

  @Prop()
  organizationId?: string;

  @Prop({ enum: ['online', 'away', 'offline'], default: 'offline' })
  presenceStatus: string;

  @Prop()
  lastActiveAt?: Date;

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: 0 })
  completedOnTimeCount: number;

  @Prop({ default: 0 })
  overdueCount: number;

  @Prop()
  avatarUrl?: string;

  @Prop()
  resetToken?: string;

  @Prop()
  resetTokenExpiresAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.password;
  },
});
