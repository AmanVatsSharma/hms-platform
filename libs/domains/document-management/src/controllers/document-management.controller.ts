import { Controller, Get, Post, Body, Put, Delete, Param, Query, UseGuards, Req, UploadedFile, ParseFilePipe, MaxFileSizeInterceptor, FileTypeValidator } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentManagementService } from '../services/document-management.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Documents')
@ApiBearerAuth()
@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentManagementController {
  constructor(private readonly service: DocumentManagementService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a document for an entity' })
  upload(@Req() req: any, @Body('entityType') entityType: string, @Body('entityId') entityId: string, @Body('documentType') documentType: string, @Body('description') description?: string) {
    return this.service.upload(req.user?.hospitalId, entityType, entityId, documentType, { description });
  }

  @Get()
  @ApiOperation({ summary: 'Find documents by entity' })
  findByEntity(@Query('entityType') entityType: string, @Query('entityId') entityId: string) {
    return this.service.findByEntity(entityType, entityId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document by ID' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a document' })
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
