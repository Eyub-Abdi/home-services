import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateCustomerProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters.' })
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  phone?: string;
}
