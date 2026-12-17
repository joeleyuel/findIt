import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import {
  ItemsService,
  ItemStatus,
} from '../items/items.service.js';

import { ItemType } from '../items/dto/create-item.dto.js';
import { Claim, ClaimStatus } from './claim.model.js';
import { CreateClaimDto } from './dto/create-claim.dto.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';

@Injectable()
export class ClaimsService {
  private claims: Claim[] = [];
  private nextId = 1;

  constructor(
    private readonly itemsService: ItemsService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  submitClaim(
    itemId: number,
    claimantId: number,
    createClaimDto: CreateClaimDto,
  ): Claim {
    const item = this.itemsService.findById(itemId);

    if (item.type !== ItemType.FOUND) {
      throw new BadRequestException(
        'Claims can only be submitted for found items',
      );
    }

    if (item.status !== ItemStatus.AVAILABLE) {
      throw new ConflictException(
        'This item is no longer available for claims',
      );
    }

    if (item.ownerId === claimantId) {
      throw new BadRequestException(
        'You cannot claim an item you reported',
      );
    }

    const existingClaim = this.claims.find(
      (claim) =>
        claim.itemId === itemId &&
        claim.claimantId === claimantId &&
        claim.status === ClaimStatus.PENDING,
    );

    if (existingClaim) {
      throw new ConflictException(
        'You already have a pending claim for this item',
      );
    }

    const alreadyApproved = this.claims.find(
      (claim) =>
        claim.itemId === itemId &&
        claim.status === ClaimStatus.APPROVED,
    );

    if (alreadyApproved) {
      throw new ConflictException(
        'This item has already been claimed',
      );
    }

    const newClaim: Claim = {
      id: this.nextId++,
      itemId,
      claimantId,
      message: createClaimDto.message.trim(),
      status: ClaimStatus.PENDING,
      createdAt: new Date(),
    };

    this.claims.push(newClaim);

    this.notificationsGateway.notifyAdmins(
      `A new claim was submitted for item ${itemId}`,
    );

    return newClaim;
  }

  findByItem(itemId: number): Claim[] {
    this.itemsService.findById(itemId);

    return this.claims.filter(
      (claim) => claim.itemId === itemId,
    );
  }

  findMine(claimantId: number): Claim[] {
    return this.claims.filter(
      (claim) => claim.claimantId === claimantId,
    );
  }

  findAll(): Claim[] {
    return [...this.claims];
  }

  decideClaim(
    claimId: number,
    status: ClaimStatus,
  ): Claim {
    if (
      status !== ClaimStatus.APPROVED &&
      status !== ClaimStatus.REJECTED
    ) {
      throw new BadRequestException('Invalid claim decision');
    }

    const claim = this.claims.find(
      (existingClaim) => existingClaim.id === claimId,
    );

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    if (claim.status !== ClaimStatus.PENDING) {
      throw new BadRequestException(
        'This claim has already been decided',
      );
    }

    if (status === ClaimStatus.APPROVED) {
      const anotherApprovedClaim = this.claims.find(
        (existingClaim) =>
          existingClaim.itemId === claim.itemId &&
          existingClaim.status === ClaimStatus.APPROVED,
      );

      if (anotherApprovedClaim) {
        throw new ConflictException(
          'Another claim for this item has already been approved',
        );
      }

      this.itemsService.markAsClaimed(claim.itemId);
    }

    claim.status = status;

    this.notificationsGateway.notifyUser(
      claim.claimantId,
      `Your claim ${claim.id} has been ${status}`,
    );

    return claim;
  }
}
