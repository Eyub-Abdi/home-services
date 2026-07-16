import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentCustomer } from '../common/decorators/current-principal.decorator';
import { AuthPrincipal } from '../auth/strategies/jwt.strategy';
import { RequestsService } from '../requests/requests.service';
import { ViewingRequestsService } from '../viewing-requests/viewing-requests.service';
import { BuyerLeadsService } from '../buyer-leads/buyer-leads.service';
import { CreateMyRequestDto } from '../requests/dto/create-my-request.dto';
import { CreateMyViewingRequestDto } from '../viewing-requests/dto/create-my-viewing-request.dto';
import { CreateMyBuyerLeadDto } from '../buyer-leads/dto/create-my-buyer-lead.dto';

/** Everything a signed-in customer does with their own submissions. */
@Controller('me')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('customer')
export class MeController {
  constructor(
    private readonly requests: RequestsService,
    private readonly viewings: ViewingRequestsService,
    private readonly leads: BuyerLeadsService,
  ) {}

  // Fundi requests
  @Post('fundi-requests')
  createFundiRequest(
    @CurrentCustomer() customer: AuthPrincipal,
    @Body() dto: CreateMyRequestDto,
  ) {
    return this.requests.createForCustomer(customer.id, dto);
  }

  @Get('fundi-requests')
  myFundiRequests(@CurrentCustomer() customer: AuthPrincipal) {
    return this.requests.findAllForCustomer(customer.id);
  }

  // Viewing requests
  @Post('viewing-requests')
  createViewingRequest(
    @CurrentCustomer() customer: AuthPrincipal,
    @Body() dto: CreateMyViewingRequestDto,
  ) {
    return this.viewings.createForCustomer(customer.id, dto);
  }

  @Get('viewing-requests')
  myViewingRequests(@CurrentCustomer() customer: AuthPrincipal) {
    return this.viewings.findAllForCustomer(customer.id);
  }

  // Buyer leads
  @Post('buyer-leads')
  createBuyerLead(
    @CurrentCustomer() customer: AuthPrincipal,
    @Body() dto: CreateMyBuyerLeadDto,
  ) {
    return this.leads.createForCustomer(customer.id, dto);
  }

  @Get('buyer-leads')
  myBuyerLeads(@CurrentCustomer() customer: AuthPrincipal) {
    return this.leads.findAllForCustomer(customer.id);
  }
}
