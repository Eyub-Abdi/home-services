import { IsEnum } from 'class-validator';

/** The subset of transitions a fundi may perform on their own request. */
export enum FundiResponse {
  accepted = 'accepted',
  rejected = 'rejected',
  completed = 'completed',
}

export class RespondRequestDto {
  @IsEnum(FundiResponse, {
    message: 'status must be accepted, rejected, or completed.',
  })
  status!: FundiResponse;
}
