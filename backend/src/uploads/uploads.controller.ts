import {
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import {
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StorageService } from './storage.service';

const multerOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 12 },
};

/**
 * Generic image upload endpoints. The frontend uploads photos first, then
 * submits the returned keys/urls with the listing or fundi payload.
 */
@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  constructor(private readonly storage: StorageService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file', multerOptions))
  async uploadOne(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided.');
    const { key } = await this.storage.save(file);
    return { key, url: this.storage.getPublicUrl(key) };
  }

  @Post('images')
  @UseInterceptors(FilesInterceptor('files', 12, multerOptions))
  async uploadMany(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files?.length) throw new BadRequestException('No files provided.');
    const saved = await Promise.all(
      files.map(async (file) => {
        const { key } = await this.storage.save(file);
        return { key, url: this.storage.getPublicUrl(key) };
      }),
    );
    return { files: saved };
  }
}
