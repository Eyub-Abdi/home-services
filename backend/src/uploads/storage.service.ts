import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as fs } from 'fs';
import { join, extname } from 'path';
import { v4 as uuid } from 'uuid';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB per image

/**
 * Storage abstraction. `local` writes to the uploads dir on disk; `s3` is
 * scaffolded so it can be swapped in later without touching callers. Callers
 * only ever deal in opaque `key`s and resolve them via `getPublicUrl()`.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly driver: 'local' | 's3';
  private readonly uploadsDir: string;
  private readonly publicBaseUrl: string;

  constructor(private readonly config: ConfigService) {
    this.driver = this.config.get<'local' | 's3'>('storage.driver') ?? 'local';
    this.uploadsDir = join(
      process.cwd(),
      this.config.get<string>('storage.uploadsDir') ?? 'uploads',
    );
    this.publicBaseUrl =
      this.config.get<string>('storage.publicBaseUrl') ??
      'http://localhost:3001';
  }

  /** Persist an uploaded file and return its opaque storage key. */
  async save(file: Express.Multer.File): Promise<{ key: string }> {
    this.validate(file);

    if (this.driver === 's3') {
      // Intentionally not implemented for local dev. When enabling S3, upload
      // `file.buffer` to the configured bucket and return the object key.
      throw new InternalServerErrorException(
        'S3 storage driver is configured but not implemented in this build.',
      );
    }

    const ext = extname(file.originalname).toLowerCase() || '.jpg';
    const key = `${uuid()}${ext}`;
    try {
      await fs.mkdir(this.uploadsDir, { recursive: true });
      await fs.writeFile(join(this.uploadsDir, key), file.buffer);
    } catch (err) {
      this.logger.error('Failed to write uploaded file', err as Error);
      throw new InternalServerErrorException('Could not store the uploaded file.');
    }
    return { key };
  }

  /** Resolve a stored key into a publicly reachable URL. */
  getPublicUrl(key: string): string {
    if (!key) return '';
    if (/^https?:\/\//i.test(key)) return key; // already absolute
    if (this.driver === 's3') {
      return `${this.publicBaseUrl}/${key}`;
    }
    return `${this.publicBaseUrl}/uploads/${key}`;
  }

  /** Best-effort delete; missing files are ignored. */
  async remove(key: string): Promise<void> {
    if (!key || /^https?:\/\//i.test(key)) return;
    if (this.driver === 's3') return; // wire up bucket delete when enabling S3
    try {
      await fs.unlink(join(this.uploadsDir, key));
    } catch (err) {
      // Ignore "not found"; log anything else without failing the request.
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
        this.logger.warn(`Could not delete file ${key}: ${(err as Error).message}`);
      }
    }
  }

  private validate(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided.');
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException(
        'Unsupported file type. Upload a JPEG, PNG, WebP, or GIF image.',
      );
    }
    if (file.size > MAX_BYTES) {
      throw new BadRequestException('Image is too large (max 8 MB).');
    }
  }
}
