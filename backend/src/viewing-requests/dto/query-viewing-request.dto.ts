import { ViewingRequestStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class QueryViewingRequestDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ViewingRequestStatus)
  status?: ViewingRequestStatus;

  @IsOptional()
  @IsUUID('4')
  listingId?: string;
}
