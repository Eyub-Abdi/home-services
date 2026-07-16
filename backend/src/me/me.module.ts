import { Module } from '@nestjs/common';
import { RequestsModule } from '../requests/requests.module';
import { ViewingRequestsModule } from '../viewing-requests/viewing-requests.module';
import { BuyerLeadsModule } from '../buyer-leads/buyer-leads.module';
import { MeController } from './me.controller';

@Module({
  imports: [RequestsModule, ViewingRequestsModule, BuyerLeadsModule],
  controllers: [MeController],
})
export class MeModule {}
