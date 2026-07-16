import { ListingType, BuyerLeadStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateBuyerLeadDto {
  @IsEnum(ListingType, { message: 'listingType must be "land" or "house".' })
  listingType!: ListingType;

  @IsString()
  @MinLength(2, { message: 'Customer name is required.' })
  @MaxLength(120)
  customerName!: string;

  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  customerPhone!: string;

  @IsString()
  @MinLength(2, { message: 'Preferred area is required.' })
  @MaxLength(120)
  areaPreference!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Minimum budget must be a number.' })
  @IsPositive({ message: 'Minimum budget must be greater than 0.' })
  budgetMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Maximum budget must be a number.' })
  @IsPositive({ message: 'Maximum budget must be greater than 0.' })
  budgetMax?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  sizePreference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  /** Optional on create; defaults to `new` in the service. */
  @IsOptional()
  @IsEnum(BuyerLeadStatus, {
    message: 'status must be new, matched, contacted, or closed.',
  })
  status?: BuyerLeadStatus;
}
