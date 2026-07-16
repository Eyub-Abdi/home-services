import { FundiRequestStatus } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class FundiRequestsQueryDto {
  @IsOptional()
  @IsEnum(FundiRequestStatus, {
    message: 'status must be pending, accepted, rejected, completed, or cancelled.',
  })
  status?: FundiRequestStatus;
}
