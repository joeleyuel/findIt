import { Test } from '@nestjs/testing';
import { ClaimsService } from './claims.service.js';
import { ItemsService } from '../items/items.service.js';
import { NotificationsGateway } from '../notifications/notifications.gateway.js';

describe('ClaimsService', () => {
  let service: ClaimsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ClaimsService,
        {
          provide: ItemsService,
          useValue: {},
        },
        {
          provide: NotificationsGateway,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<ClaimsService>(ClaimsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});