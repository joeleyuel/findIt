
export enum ClaimStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Claim {
  id: number;
  itemId: number;
  claimantId: number;
  message: string;
  status: ClaimStatus;
  createdAt: Date;
}
