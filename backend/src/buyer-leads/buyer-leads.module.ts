import { Module } from '@nestjs/common';
import { BuyerLeadsController } from './buyer-leads.controller';
import { BuyerLeadsService } from './buyer-leads.service';

@Module({
  controllers: [BuyerLeadsController],
  providers: [BuyerLeadsService],
  exports: [BuyerLeadsService], // reused by the customer (/me) module
})
export class BuyerLeadsModule {}
