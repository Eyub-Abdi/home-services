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
import { CreateBuyerLeadDto } from './dto/create-buyer-lead.dto';
import { UpdateBuyerLeadDto } from './dto/update-buyer-lead.dto';
import { QueryBuyerLeadDto } from './dto/query-buyer-lead.dto';
import { BuyerLeadsService } from './buyer-leads.service';

@Controller('buyer-leads')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class BuyerLeadsController {
  constructor(private readonly leads: BuyerLeadsService) {}

  @Get('stats')
  stats() {
    return this.leads.stats();
  }

  @Get()
  findAll(@Query() query: QueryBuyerLeadDto) {
    return this.leads.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.leads.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBuyerLeadDto) {
    return this.leads.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBuyerLeadDto,
  ) {
    return this.leads.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.leads.remove(id);
  }
}
