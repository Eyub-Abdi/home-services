import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentFundi } from '../common/decorators/current-principal.decorator';
import { AuthPrincipal } from '../auth/strategies/jwt.strategy';
import { RequestsService } from '../requests/requests.service';
import { FundisService } from '../fundis/fundis.service';
import { RespondRequestDto } from '../requests/dto/respond-request.dto';
import { UpdateFundiProfileDto } from '../fundis/dto/update-fundi-profile.dto';
import { FundiRequestsQueryDto } from './dto/fundi-requests-query.dto';

/** Everything a signed-in fundi does: their jobs and their own profile. */
@Controller('fundi')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('fundi')
export class FundiController {
  constructor(
    private readonly requests: RequestsService,
    private readonly fundis: FundisService,
  ) {}

  @Get('requests')
  myRequests(
    @CurrentFundi() fundi: AuthPrincipal,
    @Query() query: FundiRequestsQueryDto,
  ) {
    return this.requests.findAllForFundi(fundi.id, query.status);
  }

  @Patch('requests/:id')
  respond(
    @CurrentFundi() fundi: AuthPrincipal,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: RespondRequestDto,
  ) {
    return this.requests.respondAsFundi(fundi.id, id, dto);
  }

  @Get('profile')
  profile(@CurrentFundi() fundi: AuthPrincipal) {
    return this.fundis.findOne(fundi.id);
  }

  @Patch('profile')
  updateProfile(
    @CurrentFundi() fundi: AuthPrincipal,
    @Body() dto: UpdateFundiProfileDto,
  ) {
    return this.fundis.updateOwnProfile(fundi.id, dto);
  }
}
