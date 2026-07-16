import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CustomerAuthService } from './customer-auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { UpdateCustomerProfileDto } from './dto/update-customer-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { CurrentCustomer } from '../common/decorators/current-principal.decorator';
import { AuthPrincipal } from './strategies/jwt.strategy';

@Controller('auth/customer')
export class CustomerAuthController {
  constructor(private readonly auth: CustomerAuthService) {}

  @Post('register')
  register(@Body() dto: RegisterCustomerDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('customer')
  me(@CurrentCustomer() customer: AuthPrincipal) {
    return this.auth.me(customer);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('customer')
  updateProfile(
    @CurrentCustomer() customer: AuthPrincipal,
    @Body() dto: UpdateCustomerProfileDto,
  ) {
    return this.auth.updateProfile(customer, dto);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('customer')
  changePassword(
    @CurrentCustomer() customer: AuthPrincipal,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.auth.changePassword(customer, dto);
  }
}
