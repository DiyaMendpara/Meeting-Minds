import { Controller, Get, Post, Delete, Param, Body, UseInterceptors, UploadedFiles, UseGuards, Req, Res, Query } from '@nestjs/common';
import * as express from 'express';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MeetingsService } from './meetings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

/** Max file size: 10 MB */
const MAX_FILE_SIZE = 10 * 1024 * 1024;
/** Max number of files per upload */
const MAX_FILES = 5;

@Controller('meetings')
@UseGuards(JwtAuthGuard)
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Get()
  async findAll(@Req() req: any) {
    return this.meetingsService.findAll(req.user.organizationId);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    return this.meetingsService.findOne(id, req.user.organizationId);
  }

  @Post()
  @UseInterceptors(FilesInterceptor('files', MAX_FILES, {
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (_req, file, cb) => {
      const allowed = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ];
      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed: PDF, DOCX, TXT`), false);
      }
    },
  }))
  async create(
    @Body('title') title: string,
    @Body('date') date: string,
    @Body('notes') notes: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: any,
  ) {
    return this.meetingsService.create(
      title,
      date,
      notes,
      files,
      req.user?.email,
      req.user?.organizationId,
    );
  }

  @Get(':id/extract')
  async extractTasks(@Req() req: any, @Param('id') id: string) {
    return this.meetingsService.extractTasks(id, req.user.organizationId);
  }

  /** Serve the AI-structured text content of a file */
  @Get('files/:fileId')
  async getFile(@Req() req: any, @Param('fileId') fileId: string, @Res() res: express.Response) {
    const file = await this.meetingsService.findFile(fileId, req.user.organizationId);

    res.set({
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `inline; filename="${file.originalName || file.filename}"`,
    });

    res.send(file.content);
  }

  /** Download the original uploaded file with its original binary data */
  @Get('files/:fileId/download')
  async downloadFile(@Req() req: any, @Param('fileId') fileId: string, @Res() res: express.Response) {
    const file = await this.meetingsService.findFile(fileId, req.user.organizationId);

    if (!file.data) {
      // Fallback: serve the structured text content
      res.set({
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${file.originalName || file.filename}"`,
      });
      return res.send(file.content);
    }

    res.set({
      'Content-Type': file.mimetype,
      'Content-Disposition': `attachment; filename="${file.originalName || file.filename}"`,
      'Content-Length': String(file.data.length),
    });

    res.send(file.data);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.meetingsService.delete(id, req.user.organizationId);
  }
}
