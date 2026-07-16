import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Self-service profile edit a fundi can make from the mobile app. Deliberately
 * narrow: a fundi cannot change their own trade, verification, or area (those
 * stay admin-controlled for the curated directory).
 */
export class UpdateFundiProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsString()
  photoKey?: string;

  /** The services this fundi offers (free-text tags). Replaces the whole list. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30, { message: 'Up to 30 services can be listed.' })
  @IsString({ each: true })
  @MaxLength(60, { each: true, message: 'Each service is at most 60 characters.' })
  services?: string[];
}
