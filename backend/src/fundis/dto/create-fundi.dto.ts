import { Trade } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateFundiDto {
  @IsString()
  @MinLength(2, { message: 'Name is required.' })
  @MaxLength(120)
  name!: string;

  @IsEnum(Trade, { message: 'Select a valid trade.' })
  trade!: Trade;

  @IsString()
  @MinLength(2, { message: 'Area is required.' })
  @MaxLength(120)
  area!: string;

  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  phone!: string;

  /** Storage key from POST /uploads/image (optional). */
  @IsOptional()
  @IsString()
  photoKey?: string;

  @Type(() => Number)
  @IsInt({ message: 'Years of experience must be a whole number.' })
  @Min(0)
  @Max(80)
  yearsExperience!: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  /** Free-text service tags this fundi offers (e.g. "Foundation", "Palasta"). */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30, { message: 'Up to 30 services can be listed.' })
  @IsString({ each: true })
  @MaxLength(60, { each: true, message: 'Each service is at most 60 characters.' })
  services?: string[];
}
