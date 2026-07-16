import { ListingStatus } from '@prisma/client';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Move a listing along the moderation pipeline. `rejectionReason` is only
 * meaningful (and required) when transitioning to `rejected`; the service
 * clears it for every other status.
 */
export class ModerateListingDto {
  @IsEnum(ListingStatus, {
    message: 'status must be "pending", "approved", "rejected", or "sold".',
  })
  status!: ListingStatus;

  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Give a short reason (at least 3 characters).' })
  @MaxLength(500)
  rejectionReason?: string;
}
