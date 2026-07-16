import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { ViewingRequestsController } from './viewing-requests.controller';
import { ViewingRequestsService } from './viewing-requests.service';

@Module({
  imports: [UploadsModule],
  controllers: [ViewingRequestsController],
  providers: [ViewingRequestsService],
  exports: [ViewingRequestsService], // reused by the customer (/me) module
})
export class ViewingRequestsModule {}
