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
import { CreateViewingRequestDto } from './dto/create-viewing-request.dto';
import { UpdateViewingRequestDto } from './dto/update-viewing-request.dto';
import { QueryViewingRequestDto } from './dto/query-viewing-request.dto';
import { ViewingRequestsService } from './viewing-requests.service';

@Controller('viewing-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class ViewingRequestsController {
  constructor(private readonly viewings: ViewingRequestsService) {}

  @Get('stats')
  stats() {
    return this.viewings.stats();
  }

  @Get()
  findAll(@Query() query: QueryViewingRequestDto) {
    return this.viewings.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.viewings.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateViewingRequestDto) {
    return this.viewings.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateViewingRequestDto,
  ) {
    return this.viewings.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.viewings.remove(id);
  }
}
