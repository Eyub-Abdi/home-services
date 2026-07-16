import { Trade } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class QueryFundiDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(Trade)
  trade?: Trade;

  @IsOptional()
  @IsString()
  area?: string;

  // Filter to fundis who offer this exact service tag.
  @IsOptional()
  @IsString()
  service?: string;

  // Query strings arrive as "true"/"false"; coerce to a real boolean.
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  verified?: boolean;
}
