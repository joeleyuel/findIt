
import { IsEnum } from 'class-validator';
import { ClaimStatus } from '../claim.model.js';

export class DecideClaimDto {
  @IsEnum(ClaimStatus)
  status: ClaimStatus;
}
