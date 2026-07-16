import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';
import { CreateViewingRequestDto } from './create-viewing-request.dto';

/**
 * All create fields optional, plus `scheduledDate` — the admin-confirmed
 * viewing time, set when moving a request to `scheduled`.
 */
export class UpdateViewingRequestDto extends PartialType(
  CreateViewingRequestDto,
) {
  @IsOptional()
  @Type(() => Date)
  @IsDate({ message: 'Enter a valid scheduled date/time.' })
  scheduledDate?: Date | null;
}
