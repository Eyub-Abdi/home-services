import { ViewingRequestStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateViewingRequestDto {
  @IsUUID('4', { message: 'A valid property must be selected.' })
  listingId!: string;

  @IsString()
  @MinLength(2, { message: 'Customer name is required.' })
  @MaxLength(120)
  customerName!: string;

  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  customerPhone!: string;

  @Type(() => Date)
  @IsDate({ message: 'Enter a valid preferred date/time.' })
  preferredDate!: Date;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  /** Optional on create; defaults to `pending` in the service. */
  @IsOptional()
  @IsEnum(ViewingRequestStatus, {
    message: 'status must be pending, scheduled, completed, or cancelled.',
  })
  status?: ViewingRequestStatus;
}
