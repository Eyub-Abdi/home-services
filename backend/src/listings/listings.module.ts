import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({
  imports: [UploadsModule], // for StorageService (photo URLs + cleanup)
  controllers: [ListingsController],
  providers: [ListingsService],
  exports: [ListingsService], // reused by the public + customer (/me) modules
})
export class ListingsModule {}
