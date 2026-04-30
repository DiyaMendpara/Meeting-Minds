import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MeetingDocument = Meeting & Document;

@Schema({ _id: false })
class MeetingDeadline {
  @Prop({ required: true })
  label: string;

  @Prop()
  dueDate?: string;
}

@Schema({ _id: false })
class StructuredMeetingData {
  @Prop()
  meetingTitle?: string;

  @Prop()
  createdOn?: Date;

  @Prop({ type: [String], default: [] })
  employeesInvolved: string[];

  @Prop({ type: [MeetingDeadline], default: [] })
  deadlines: MeetingDeadline[];

  @Prop({ default: 0 })
  totalTasks: number;

  @Prop({ type: [String], default: [] })
  sourceFiles: string[];

  @Prop({ default: '' })
  rawInput: string;

  @Prop({ default: '' })
  structuredText: string;
}

const MeetingDeadlineSchema = SchemaFactory.createForClass(MeetingDeadline);
const StructuredMeetingDataSchema = SchemaFactory.createForClass(StructuredMeetingData);

@Schema({ timestamps: true })
export class Meeting {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  date: Date;

  @Prop({ default: '' })
  createdBy: string;

  @Prop({ default: '' })
  organizationId: string;

  @Prop({ enum: ['pending', 'processed', 'completed'], default: 'pending' })
  status: string;

  @Prop({ default: '' })
  meetingText: string;

  @Prop({ default: '' })
  notes: string;

  @Prop({ type: [String], default: [] })
  fileIds: string[];

  @Prop({ type: StructuredMeetingDataSchema, default: {} })
  structuredData: StructuredMeetingData;

  @Prop({ default: '' })
  aiSummary: string;

  @Prop({ default: '' })
  aiRecommendation: string;
}

export const MeetingSchema = SchemaFactory.createForClass(Meeting);

MeetingSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
  },
});
