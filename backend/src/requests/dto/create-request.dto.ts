import { FundiRequestStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateRequestDto {
  @IsUUID('4', { message: 'A valid fundi must be selected.' })
  fundiId!: string;

  @IsString()
  @MinLength(2, { message: 'Customer name is required.' })
  @MaxLength(120)
  customerName!: string;

  @IsString()
  @MinLength(7, { message: 'Enter a valid phone number.' })
  @MaxLength(30)
  customerPhone!: string;

  @IsString()
  @MinLength(2, { message: 'Area is required.' })
  @MaxLength(120)
  area!: string;

  @IsString()
  @MinLength(10, { message: 'Describe the job in at least 10 characters.' })
  @MaxLength(2000)
  description!: string;

  /** Optional on create; defaults to `pending` in the service. */
  @IsOptional()
  @IsEnum(FundiRequestStatus, {
    message: 'status must be pending, accepted, rejected, completed, or cancelled.',
  })
  status?: FundiRequestStatus;
}
