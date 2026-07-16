import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

/** Admin-only: provision (or reset) login credentials for a fundi record. */
export class SetFundiAccountDto {
  @IsEmail({}, { message: 'Enter a valid email address.' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters.' })
  @MaxLength(72) // bcrypt only uses the first 72 bytes
  password!: string;
}
