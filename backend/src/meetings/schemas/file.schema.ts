import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FileDocument = File & Document;

@Schema({ timestamps: true })
export class File {
  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimetype: string;

  @Prop({ required: true })
  meetingTitle: string;

  /** AI-structured text version of the file content */
  @Prop({ default: '' })
  content: string;

  /** Original binary file data stored as a Buffer */
  @Prop({ type: Buffer })
  data: Buffer;

  @Prop({ default: 0 })
  size: number;

  @Prop({ required: true })
  organizationId: string;
}

export const FileSchema = SchemaFactory.createForClass(File);

FileSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc: any, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    // Don't include raw binary data in JSON responses
    delete ret.data;
  },
});
