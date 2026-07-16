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
import { CreateFundiDto } from './dto/create-fundi.dto';
import { UpdateFundiDto } from './dto/update-fundi.dto';
import { VerifyFundiDto } from './dto/verify-fundi.dto';
import { SetFundiAccountDto } from './dto/set-fundi-account.dto';
import { QueryFundiDto } from './dto/query-fundi.dto';
import { FundisService } from './fundis.service';

@Controller('fundis')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin')
export class FundisController {
  constructor(private readonly fundis: FundisService) {}

  @Get('stats')
  stats() {
    return this.fundis.stats();
  }

  @Get()
  findAll(@Query() query: QueryFundiDto) {
    return this.fundis.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.fundis.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateFundiDto) {
    return this.fundis.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateFundiDto,
  ) {
    return this.fundis.update(id, dto);
  }

  @Patch(':id/verify')
  verify(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: VerifyFundiDto,
  ) {
    return this.fundis.setVerification(id, dto);
  }

  /** Provision or reset a fundi's mobile-app login credentials. */
  @Patch(':id/account')
  setAccount(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: SetFundiAccountDto,
  ) {
    return this.fundis.setAccount(id, dto);
  }

  /** Revoke a fundi's login (keeps the directory record). */
  @Delete(':id/account')
  clearAccount(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.fundis.clearAccount(id);
  }

  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.fundis.remove(id);
  }
}
