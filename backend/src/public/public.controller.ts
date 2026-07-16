import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { QueryListingDto } from '../listings/dto/query-listing.dto';
import { QueryFundiDto } from '../fundis/dto/query-fundi.dto';
import { PublicService } from './public.service';

/** Public, unauthenticated endpoints the mobile app uses before/without login. */
@Controller('public')
export class PublicController {
  constructor(private readonly publicApi: PublicService) {}

  @Get('listings')
  listings(@Query() query: QueryListingDto) {
    return this.publicApi.listListings(query);
  }

  @Get('listings/:id')
  listing(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.publicApi.getListing(id);
  }

  @Get('services')
  services() {
    return this.publicApi.listServices();
  }

  @Get('fundis')
  fundis(@Query() query: QueryFundiDto) {
    return this.publicApi.listFundis(query);
  }

  @Get('fundis/:id')
  fundi(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.publicApi.getFundi(id);
  }
}
