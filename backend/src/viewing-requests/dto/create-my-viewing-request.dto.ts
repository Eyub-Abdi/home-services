import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

/** A logged-in customer's request to view a property. */
export class CreateMyViewingRequestDto {
  @IsUUID('4', { message: 'A valid property must be selected.' })
  listingId!: string;

  @Type(() => Date)
  @IsDate({ message: 'Enter a valid preferred date/time.' })
  preferredDate!: Date;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
