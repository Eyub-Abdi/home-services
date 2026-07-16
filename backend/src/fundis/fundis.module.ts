import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { FundisController } from './fundis.controller';
import { FundisService } from './fundis.service';

@Module({
  imports: [UploadsModule],
  controllers: [FundisController],
  providers: [FundisService],
  exports: [FundisService], // reused by the public + fundi modules
})
export class FundisModule {}
