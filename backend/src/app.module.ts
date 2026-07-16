import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ListingsModule } from './listings/listings.module';
import { FundisModule } from './fundis/fundis.module';
import { RequestsModule } from './requests/requests.module';
import { ViewingRequestsModule } from './viewing-requests/viewing-requests.module';
import { BuyerLeadsModule } from './buyer-leads/buyer-leads.module';
import { UploadsModule } from './uploads/uploads.module';
import { PublicModule } from './public/public.module';
import { MeModule } from './me/me.module';
import { FundiModule } from './fundi/fundi.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    PrismaModule,
    AuthModule,
    UploadsModule,
    ListingsModule,
    FundisModule,
    RequestsModule,
    ViewingRequestsModule,
    BuyerLeadsModule,
    PublicModule,
    MeModule,
    FundiModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
