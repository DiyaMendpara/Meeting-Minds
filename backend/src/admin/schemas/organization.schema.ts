import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type OrganizationDocument = Organization & Document;

@Schema({ timestamps: true })
export class Organization {
  @Prop({ default: 'ORG-001' })
  orgId: string;

  @Prop({ default: 'Meeting Minds' })
  organizationName: string;

  @Prop({ default: '' })
  adminId: string;

  @Prop({ default: 'Meeting Minds', unique: true, index: true })
  name: string;

  @Prop({ default: 'support@meetingminds.com' })
  email: string;

  @Prop({ type: [String], default: ['Engineering', 'Operations'] })
  departments: string[];
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);

OrganizationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
  },
});
