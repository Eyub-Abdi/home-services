import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';

@Module({
  imports: [UploadsModule],
  controllers: [RequestsController],
  providers: [RequestsService],
  exports: [RequestsService], // reused by the customer (/me) + fundi modules
})
export class RequestsModule {}
