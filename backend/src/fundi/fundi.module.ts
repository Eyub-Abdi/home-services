import { Module } from '@nestjs/common';
import { RequestsModule } from '../requests/requests.module';
import { FundisModule } from '../fundis/fundis.module';
import { FundiController } from './fundi.controller';

@Module({
  imports: [RequestsModule, FundisModule],
  controllers: [FundiController],
})
export class FundiModule {}
