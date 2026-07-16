import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * A logged-in customer's request to a fundi. Name/phone come from the account,
 * and status is always `pending` — so, unlike the admin CreateRequestDto, this
 * only carries the job details.
 */
export class CreateMyRequestDto {
  @IsUUID('4', { message: 'A valid fundi must be selected.' })
  fundiId!: string;

  @IsString()
  @MinLength(2, { message: 'Area is required.' })
  @MaxLength(120)
  area!: string;

  @IsString()
  @MinLength(10, { message: 'Describe the job in at least 10 characters.' })
  @MaxLength(2000)
  description!: string;

  /** Which of the fundi's services this request is for (optional, multi-select). */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  services?: string[];
}
