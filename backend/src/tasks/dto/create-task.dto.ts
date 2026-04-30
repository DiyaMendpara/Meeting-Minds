import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, IsBoolean, IsDateString } from 'class-validator';

export class SubtaskDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsBoolean()
  completed: boolean;
}

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  assignedTo: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  assignees?: string[];

  @IsEnum(['solo', 'collaborative'])
  @IsOptional()
  assignmentMode?: 'solo' | 'collaborative';

  @IsEnum(['Low', 'Medium', 'High'])
  @IsOptional()
  priority?: 'Low' | 'Medium' | 'High';

  @IsEnum(['Pending', 'Completed', 'Overdue'])
  @IsOptional()
  status?: string;

  @IsDateString()
  @IsOptional()
  deadline?: string;

  @IsString()
  @IsOptional()
  meetingId?: string;

  @IsArray()
  @IsOptional()
  subtasks?: SubtaskDto[];
}
