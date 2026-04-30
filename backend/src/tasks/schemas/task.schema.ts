import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TaskDocument = Task & Document;

@Schema()
class Subtask {
  @Prop({ required: true })
  title: string;

  @Prop({ default: false })
  completed: boolean;
}
const SubtaskSchema = SchemaFactory.createForClass(Subtask);

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  assignedTo: string;

  @Prop({ type: [String], default: [] })
  assignees: string[];

  @Prop({ enum: ['solo', 'collaborative'], default: 'solo' })
  assignmentMode: string;

  @Prop({ enum: ['Low', 'Medium', 'High'], required: true })
  priority: string;

  @Prop({ enum: ['Pending', 'Completed', 'Overdue'], default: 'Pending' })
  status: string;

  @Prop({ required: true })
  deadline: Date;

  @Prop()
  dueDate?: Date;

  @Prop({ default: false })
  isArchived: boolean;

  @Prop()
  meetingId?: string;

  @Prop({ type: [SubtaskSchema], default: [] })
  subtasks: Subtask[];

  @Prop()
  completedDate?: Date;

  @Prop()
  assignedDate?: Date;

  @Prop()
  duration?: number;

  @Prop()
  createdByRole?: string;

  @Prop({ default: 0 })
  scoreImpact: number;

  @Prop({ default: false })
  scoreApplied: boolean;

  @Prop({ default: '' })
  organizationId: string;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

TaskSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
  },
});
