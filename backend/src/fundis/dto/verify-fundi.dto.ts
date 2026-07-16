import { IsBoolean } from 'class-validator';

/** Toggle a fundi's verified status. Sets/clears `verifiedAt` in the service. */
export class VerifyFundiDto {
  @IsBoolean()
  verified!: boolean;
}
