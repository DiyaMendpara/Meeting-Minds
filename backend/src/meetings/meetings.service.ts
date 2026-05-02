import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Meeting, MeetingDocument } from './schemas/meeting.schema';
import { File, FileDocument } from './schemas/file.schema';
import Groq from 'groq-sdk';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mammoth = require('mammoth');

type ExtractResponse = {
  summary: string;
  recommendation: string;
  tasks: Array<{
    title: string;
    description: string;
    priority: 'Low' | 'Medium' | 'High';
    assignedTo?: string;
    deadline?: string;
  }>;
  detectionWarnings?: string[];
};

@Injectable()
export class MeetingsService {
  private groq?: Groq;

  private readonly logger = new Logger(MeetingsService.name);

  constructor(
    @InjectModel(Meeting.name) private meetingModel: Model<MeetingDocument>,
    @InjectModel(File.name) private fileModel: Model<FileDocument>,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const apiKey = this.configService.get<string>('GROQ_API_KEY');
    if (apiKey) {
      this.groq = new Groq({ apiKey });
    }
  }

  async findAll(orgId: string): Promise<MeetingDocument[]> {
    return this.meetingModel.find({ organizationId: orgId }).sort({ date: -1 }).exec();
  }

  async findOne(id: string, orgId: string): Promise<MeetingDocument> {
    const meeting = await this.meetingModel.findOne({ _id: id, organizationId: orgId }).exec();
    if (!meeting) {
      throw new NotFoundException(`Meeting with ID ${id} not found in your organization`);
    }
    return meeting;
  }

  async create(
    title: string,
    date: string,
    notes: string,
    files?: Express.Multer.File[],
    createdBy?: string,
    organizationId?: string,
  ): Promise<MeetingDocument> {
    const fileSections = files && files.length > 0 ? await Promise.all(files.map((file) => this.readFileContent(file))) : [];
    const rawInput = [notes?.trim(), ...fileSections].filter(Boolean).join('\n\n');

    if (!rawInput.trim()) {
      throw new BadRequestException('Meeting content is required.');
    }

    const structuredData = await this.structureMeetingContent({
      title,
      date,
      notes,
      fileNames: files ? files.map((file) => file.originalname) : [],
      rawInput,
    });

    const newMeeting = new this.meetingModel({
      title: structuredData.meetingTitle || title || this.extractFallbackTitle(rawInput),
      date: date ? new Date(date) : new Date(),
      notes,
      meetingText: structuredData.structuredText,
      status: 'pending',
      structuredData,
      createdBy: createdBy || '',
      organizationId: organizationId || '',
    });

    const savedMeeting = await newMeeting.save();

    // Process and save files: store both original binary and AI-structured text
    if (files && files.length > 0) {
      const fileIds: string[] = [];
      for (const file of files) {
        const rawText = await this.readFileContent(file);
        const structuredContent = await this.structureFileWithAI(rawText, file.originalname);

        const newFile = new this.fileModel({
          filename: `${savedMeeting.title}_${file.originalname}`,
          originalName: file.originalname,
          mimetype: file.mimetype,
          meetingTitle: savedMeeting.title,
          content: structuredContent,
          data: file.buffer,
          size: file.size,
          organizationId: savedMeeting.organizationId,
        });

        const savedFile = await newFile.save();
        fileIds.push(savedFile._id.toString());
      }

      savedMeeting.fileIds = fileIds;
      await savedMeeting.save();
    }

    return savedMeeting;
  }

  private async structureFileWithAI(content: string, originalName: string): Promise<string> {
    if (!this.groq) {
      return `[AI Structuring unavailable] Original Filename: ${originalName}\n\n${content}`;
    }

    const prompt = `
      You are an expert document assistant. I will provide you with the raw text extracted from a file named "${originalName}".
      Your task is to REWRITE and STRUCTURE this content into clean, professional, and well-organized meeting notes or a summary document.
      
      Requirements:
      1. Correct any obvious OCR or extraction errors.
      2. Use clear headings (e.g., Summary, Key Points, Decisions, Action Items).
      3. Maintain all critical data, names, and dates.
      4. Avoid conversational filler; stay professional.
      
      Raw Content:
      ${content}
    `;

    try {
      const response = await this.groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama3-8b-8192',
      });

      return response.choices[0].message.content || content;
    } catch (error) {
      console.error('Groq AI Structuring failed:', error);
      return `[AI Structuring Failed] Original Filename: ${originalName}\n\n${content}`;
    }
  }

  async extractTasks(id: string, orgId: string): Promise<ExtractResponse> {
    const meeting = await this.findOne(id, orgId);
    
    const rawContent = meeting.structuredData?.rawInput || meeting.notes || '';
    const sourceText = rawContent.trim() || meeting.meetingText || '';
    
    if (!sourceText.trim()) {
      this.logger.warn(`No text found for meeting ${id}, returning empty review.`);
      return {
        summary: 'No meeting content was found to analyze.',
        recommendation: 'Add meeting notes or upload files to enable AI task extraction.',
        tasks: [],
        detectionWarnings: ['The meeting content was empty or unreadable.'],
      };
    }

    let extractedData: ExtractResponse;
    try {
      if (this.groq) {
        extractedData = await this.extractWithGroq(sourceText, meeting);
      } else {
        extractedData = this.extractWithHeuristics(meeting);
      }
    } catch (err) {
      this.logger.error(`AI Extraction failed unexpectedly: ${err.message}`);
      extractedData = this.extractWithHeuristics(meeting);
      extractedData.detectionWarnings = [...(extractedData.detectionWarnings || []), 'AI service error. Heuristics used as fallback.'];
    }

    const fallbackTasks = this.extractWithHeuristics(meeting).tasks;
    if ((!extractedData.tasks || extractedData.tasks.length === 0) && fallbackTasks.length > 0) {
      extractedData.tasks = fallbackTasks;
      extractedData.detectionWarnings = [...(extractedData.detectionWarnings || []), 'AI did not detect tasks reliably, so heuristic task suggestions were added.'];
    }

    meeting.status = 'processed';
    meeting.aiSummary = extractedData.summary || 'Summary unavailable.';
    meeting.aiRecommendation = extractedData.recommendation || 'No specific recommendations.';
    
    if (meeting.structuredData) {
      meeting.structuredData.totalTasks = extractedData.tasks?.length || 0;
      meeting.markModified('structuredData');
    }
    
    await meeting.save();

    if (extractedData.tasks && extractedData.tasks.length > 0) {
      for (const task of extractedData.tasks) {
        if (task.assignedTo && task.assignedTo.toLowerCase() !== 'unassigned') {
          try {
            const user = await this.usersService.findByNamePartial(task.assignedTo, orgId);
            if (user) {
              this.logger.log(`Resolved AI name '${task.assignedTo}' to email '${user.email}'`);
              task.assignedTo = user.email;
            }
          } catch (e) {
            this.logger.warn(`Failed to resolve name '${task.assignedTo}': ${e.message}`);
          }
        }
      }
    }

    return extractedData;
  }

  async findFile(id: string, orgId: string): Promise<FileDocument> {
    const file = await this.fileModel.findOne({ _id: id, organizationId: orgId }).exec();
    if (!file) {
      throw new NotFoundException(`File with ID ${id} not found in your organization`);
    }
    return file;
  }

  async delete(id: string, orgId: string): Promise<void> {
    const meeting = await this.meetingModel.findOneAndDelete({ _id: id, organizationId: orgId }).exec();
    if (!meeting) {
      throw new NotFoundException(`Meeting with ID ${id} not found in your organization`);
    }

    // Clean up associated file documents
    if (meeting.fileIds && meeting.fileIds.length > 0) {
      await this.fileModel.deleteMany({ _id: { $in: meeting.fileIds } }).exec();
    }
  }

  private async readFileContent(file: Express.Multer.File): Promise<string> {
    if (file.mimetype === 'application/pdf') {
      const pdfData = await pdfParse(file.buffer);
      return `[File Content: ${file.originalname}]\n${pdfData.text}`;
    }

    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const docxData = await mammoth.extractRawText({ buffer: file.buffer });
      return `[File Content: ${file.originalname}]\n${docxData.value}`;
    }

    if (file.mimetype === 'text/plain') {
      return `[File Content: ${file.originalname}]\n${file.buffer.toString('utf-8')}`;
    }

    return `[File Content: ${file.originalname}]\nUnsupported file type received.`;
  }

  private async structureMeetingContent(input: {
    title: string;
    date: string;
    notes: string;
    fileNames: string[];
    rawInput: string;
  }) {
    const employeesInvolved = [...new Set((input.rawInput.match(/[A-Z][a-z]+(?:\s[A-Z][a-z]+)*/g) || []).slice(0, 8))];
    const deadlineMatches = Array.from(
      input.rawInput.matchAll(/\b(?:due|deadline|by)\s*[:\-]?\s*([A-Za-z]+\s+\d{1,2}(?:,\s*\d{4})?|\d{4}-\d{2}-\d{2})/gi),
    );
    const deadlines = deadlineMatches.map((match, index) => ({
      label: `Deadline ${index + 1}`,
      dueDate: match[1],
    }));

    const taskMarkers = input.rawInput.match(/\b(action item|todo|task|follow up|follow-up)\b/gi) || [];
    const meetingTitle = input.title?.trim() || this.extractFallbackTitle(input.rawInput);
    const createdOn = input.date ? new Date(input.date) : new Date();
    const structuredText = [
      `Meeting title: ${meetingTitle}`,
      `Date of creation: ${createdOn.toISOString()}`,
      `Employees involved: ${employeesInvolved.length ? employeesInvolved.join(', ') : 'Not clearly specified'}`,
      `Deadlines: ${deadlines.length ? deadlines.map((item) => item.dueDate).join(', ') : 'Not clearly specified'}`,
      `Total tasks indicators: ${taskMarkers.length}`,
      '',
      'Structured source content:',
      input.rawInput.trim(),
    ].join('\n');

    return {
      meetingTitle,
      createdOn,
      employeesInvolved,
      deadlines,
      totalTasks: taskMarkers.length,
      sourceFiles: input.fileNames,
      rawInput: input.rawInput,
      structuredText,
    };
  }

  private extractFallbackTitle(rawInput: string) {
    return rawInput.split('\n').find((line) => line.trim())?.trim().slice(0, 80) || 'Untitled Meeting';
  }

  private async extractWithGroq(meetingText: string, meeting?: Partial<MeetingDocument>): Promise<ExtractResponse> {
    const prompt = `
You are an elite business analyst and meeting assistant. Analyze the following meeting transcript/notes with 100% precision.

Tasks to perform:
1. Provide a high-level executive summary (3-4 sentences) of the meeting content.
2. Provide one strategic recommendation based on the discussion points.
3. Extract ALL Action Items (tasks) from the text. For each task:
   - Title: Clear and action-oriented.
   - Description: Brief context.
   - Priority: Low, Medium, or High.
   - AssignedTo: The specific person mentioned (use their name exactly as written), or "Unassigned" if nobody is specified.

IMPORTANT: If no explicit tasks are found, look for any implied action items, follow-ups, or decisions that require someone to act on them. Always try to extract at least one task.

Respect the STRICT JSON OUTPUT below. Do NOT include any text outside the JSON object.
{
  "summary": "...",
  "recommendation": "...",
  "tasks": [
    {
      "title": "...",
      "description": "...",
      "priority": "Low|Medium|High",
      "assignedTo": "...",
      "deadline": "YYYY-MM-DD"
    }
  ]
}

NOTE: For the "deadline" field, look for specific dates, days of the week, or phrases like "by next Friday". Convert them to YYYY-MM-DD format if possible, otherwise use the closest relative date. If no deadline is mentioned, leave the field empty or omit it.

Meeting Content:
${meetingText}
    `.trim();

    // Try primary model, then fallback model
    const models = ['llama-3.3-70b-versatile', 'llama3-70b-8192', 'llama3-8b-8192'];

    for (const model of models) {
      try {
        this.logger.log(`Attempting Groq extraction with model: ${model}`);
        const response = await this.groq!.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model,
          response_format: { type: 'json_object' },
          temperature: 0.3,
        });

        const raw = response.choices[0].message.content || '{}';
        const parsed = JSON.parse(raw);

        // Validate that we got a proper response
        if (parsed.summary && Array.isArray(parsed.tasks)) {
          this.logger.log(`Groq extraction succeeded with ${model}: ${parsed.tasks.length} tasks`);
          return parsed;
        }

        this.logger.warn(`Groq model ${model} returned incomplete data, trying next model...`);
      } catch (error) {
        this.logger.warn(`Groq model ${model} failed: ${error?.message || error}`);
      }
    }

    // All models failed, use heuristic fallback
    this.logger.warn('All Groq models failed, falling back to heuristics');
    return {
      ...this.extractWithHeuristics(meeting || { meetingText } as Partial<MeetingDocument>),
      detectionWarnings: ['AI extraction was unavailable. Heuristic task detection was used as a fallback.'],
    };
  }

  private extractWithHeuristics(meeting: Partial<MeetingDocument>): ExtractResponse {
    const rawText = meeting.structuredData?.rawInput || meeting.notes || '';
    const text = rawText.trim() || meeting.meetingText || '';
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      // Skip metadata-prefixed lines from structuredText
      .filter((line) => !line.startsWith('Meeting title:') && !line.startsWith('Date of creation:') && !line.startsWith('Employees involved:') && !line.startsWith('Deadlines:') && !line.startsWith('Total tasks indicators:') && !line.startsWith('Structured source content:'));

    const taskLines = lines.filter((line) =>
      /(?:^[-*]\s)|(?:\baction item\b)|(?:\btodo\b)|(?:\bfollow up\b)|(?:\bneed to\b)|(?:\bwill\b)|(?:\bshould\b)|(?:\bmust\b)|(?:\btask\b)/i.test(line),
    );

    const tasks = taskLines.slice(0, 12).map((line) => {
      const cleanLine = line.replace(/^[-*]\s*/, '').replace(/^\[File Content:.*?\]\s*/, '');
      return {
        title: cleanLine.slice(0, 60),
        description: cleanLine,
        priority: /urgent|asap|critical|blocker/i.test(cleanLine)
          ? 'High'
          : /soon|review|follow/i.test(cleanLine)
            ? 'Medium'
            : 'Low',
        assignedTo: this.inferAssignee(cleanLine),
        deadline: this.inferDeadline(cleanLine),
      };
    }) as ExtractResponse['tasks'];

    // Build a proper summary from meeting metadata
    const title = meeting.structuredData?.meetingTitle || meeting.title || 'Untitled Meeting';
    const employees = meeting.structuredData?.employeesInvolved || [];
    const contentPreview = lines.slice(0, 2).join(' ').slice(0, 200);
    const summaryParts = [`Meeting: ${title}.`];
    if (employees.length) summaryParts.push(`Participants: ${employees.join(', ')}.`);
    if (contentPreview) summaryParts.push(contentPreview);
    const summary = summaryParts.join(' ').slice(0, 350) || 'Meeting captured and structured for review.';

    return {
      summary,
      recommendation: tasks.length
        ? 'Review the extracted tasks, confirm owners, and add any missing manual items before approval.'
        : 'No reliable task markers were detected. Add manual tasks directly on the AI review page.',
      tasks,
      detectionWarnings: tasks.length === 0 ? ['No clear task markers detected in the uploaded content. You can add tasks manually below.'] : [],
    };
  }

  private inferAssignee(line: string): string {
    // Check for explicit assignment "Owner: Name", "Assigned to: Name"
    const explicitMatch = line.match(/(?:owner|assign(?:ed)? to|with)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/i);
    if (explicitMatch) return explicitMatch[1];

    // Check for "Name will..." sentence structure
    const willMatch = line.match(/^([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s+(?:will|is going to|to handle)/);
    if (willMatch) return willMatch[1];

    // Check for email
    const emailMatch = line.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (emailMatch) return emailMatch[0].toLowerCase();

    return '';
  }

  private inferDeadline(line: string): string {
    const match = line.match(/\b(?:due|deadline|by)\s*[:\-]?\s*(\d{4}-\d{2}-\d{2}|[A-Za-z]+\s+\d{1,2}(?:,\s*\d{4})?)/i);
    if (!match) return '';
    
    // Simple date normalization if it's already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(match[1])) return match[1];
    
    try {
      const d = new Date(match[1]);
      if (!isNaN(d.getTime())) {
        return d.toISOString().slice(0, 10);
      }
    } catch (e) {}
    
    return '';
  }
}
