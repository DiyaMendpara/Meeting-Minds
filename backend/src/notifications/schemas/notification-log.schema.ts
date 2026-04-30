import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type NotificationLogDocument = NotificationLog & Document;

@Schema({ timestamps: true })
export class NotificationLog {
  @Prop({ required: true })
  to: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  body: string;

  @Prop({ enum: ['assignment', 'invite', 'reminder', 'system', 'password-reset', 'overdue'], default: 'system' })
  type: string;

  @Prop({ enum: ['sent', 'queued', 'failed', 'logged'], default: 'sent' })
  status: string;

  @Prop({ default: Date.now })
  sentAt: Date;

  @Prop()
  errorMessage?: string;

  @Prop({ default: '' })
  organizationId: string;

  @Prop({ default: false })
  isRead: boolean;
}

export const NotificationLogSchema = SchemaFactory.createForClass(NotificationLog);

NotificationLogSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
  },
});
