import { Module } from '@nestjs/common';
import { ListingsModule } from '../listings/listings.module';
import { FundisModule } from '../fundis/fundis.module';
import { PublicController } from './public.controller';
import { PublicService } from './public.service';

@Module({
  imports: [ListingsModule, FundisModule],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
