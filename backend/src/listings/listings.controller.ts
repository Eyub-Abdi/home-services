import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { ModerateListingDto } from './dto/moderate-listing.dto';
import { QueryListingDto } from './dto/query-listing.dto';
import { ListingsService } from './listings.service';

@Controller('listings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Get('stats')
  stats() {
    return this.listings.stats();
  }

  @Get()
  findAll(@Query() query: QueryListingDto) {
    return this.listings.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.listings.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateListingDto) {
    return this.listings.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateListingDto,
  ) {
    return this.listings.update(id, dto);
  }

  @Patch(':id/moderate')
  moderate(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ModerateListingDto,
  ) {
    return this.listings.moderate(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.listings.remove(id);
  }
}
