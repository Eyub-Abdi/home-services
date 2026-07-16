import { ListingType, BuyerLeadStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class QueryBuyerLeadDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(BuyerLeadStatus)
  status?: BuyerLeadStatus;

  @IsOptional()
  @IsEnum(ListingType)
  listingType?: ListingType;

  @IsOptional()
  @IsString()
  area?: string;
}
