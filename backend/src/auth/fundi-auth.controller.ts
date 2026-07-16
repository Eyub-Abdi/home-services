import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FundiAuthService } from './fundi-auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { CurrentFundi } from '../common/decorators/current-principal.decorator';
import { AuthPrincipal } from './strategies/jwt.strategy';

@Controller('auth/fundi')
export class FundiAuthController {
  constructor(private readonly auth: FundiAuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('fundi')
  me(@CurrentFundi() fundi: AuthPrincipal) {
    return this.auth.me(fundi);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('fundi')
  changePassword(
    @CurrentFundi() fundi: AuthPrincipal,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.auth.changePassword(fundi, dto);
  }
}
