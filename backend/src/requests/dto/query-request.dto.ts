import { FundiRequestStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class QueryRequestDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(FundiRequestStatus)
  status?: FundiRequestStatus;

  @IsOptional()
  @IsUUID('4')
  fundiId?: string;

  @IsOptional()
  @IsString()
  area?: string;
}
