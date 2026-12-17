
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  ParseIntPipe,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

import { ClaimsService } from './claims.service.js';
import { CreateClaimDto } from './dto/create-claim.dto.js';
import { DecideClaimDto } from './dto/decide-claim.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../auth/user.model.js';

interface AuthenticatedRequest {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
}

@ApiTags('Claims')
@ApiBearerAuth('JWT-auth')
@Controller()
@UseGuards(JwtAuthGuard)
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post('items/:itemId/claims')
  @ApiOperation({ summary: 'Submit a claim for a found item' })
  submitClaim(
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() createClaimDto: CreateClaimDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.claimsService.submitClaim(
      itemId,
      request.user.userId,
      createClaimDto,
    );
  }

  @Get('items/:itemId/claims')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get claims for an item (admin only)' })
  findClaims(@Param('itemId', ParseIntPipe) itemId: number) {
    return this.claimsService.findByItem(itemId);
  }

  @Get('claims/mine')
  @ApiOperation({ summary: 'Get claims submitted by the logged-in user' })
  findMyClaims(@Req() request: AuthenticatedRequest) {
    return this.claimsService.findMine(request.user.userId);
  }

  @Get('claims')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get all claims (admin only)' })
  findAll() {
    return this.claimsService.findAll();
  }

  @Patch('claims/:claimId/decision')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Approve or reject a claim (admin only)' })
  decideClaim(
    @Param('claimId', ParseIntPipe) claimId: number,
    @Body() decideClaimDto: DecideClaimDto,
  ) {
    return this.claimsService.decideClaim(
      claimId,
      decideClaimDto.status,
    );
  }
}
