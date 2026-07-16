import { ListingType, SellerType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateListingDto {
  @IsEnum(ListingType, { message: 'listingType must be "land" or "house".' })
  listingType!: ListingType;

  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters.' })
  @MaxLength(160)
  title!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a number.' })
  @IsPositive({ message: 'Price must be greater than 0.' })
  price!: number;

  @IsOptional()
  @IsBoolean()
  priceNegotiable?: boolean = false;

  @IsString()
  @MinLength(2, { message: 'Area is required.' })
  @MaxLength(120)
  area!: string;

  @IsString()
  @MinLength(1, { message: 'Size is required.' })
  @MaxLength(120)
  size!: string;

  @IsString()
  @MinLength(10, { message: 'Description must be at least 10 characters.' })
  @MaxLength(4000)
  description!: string;

  @IsEnum(SellerType, { message: 'sellerType must be "owner" or "dalali".' })
  sellerType!: SellerType;

  @IsString()
  @MinLength(2, { message: 'Contact name is required.' })
  @MaxLength(120)
  contactName!: string;

  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  contactPhone!: string;

  // Status is not set on create — new listings always enter the pipeline as
  // `pending` and move on via the moderation endpoint.

  /**
   * Ordered list of photo storage keys (from POST /uploads/images).
   * Array order is the display order. Omit or send [] for no photos.
   */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12, { message: 'A listing can have at most 12 photos.' })
  @IsString({ each: true })
  photos?: string[];
}
