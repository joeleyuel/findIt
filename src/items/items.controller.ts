
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  BadRequestException,
  Logger,
  PayloadTooLargeException,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiOperation,
} from '@nestjs/swagger';

import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';

import { ItemsService } from './items.service.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { FindItemsQueryDto } from './dto/find-items-query.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UserRole } from '../auth/user.model.js';

interface AuthenticatedRequest {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

@ApiTags('Items')
@ApiBearerAuth('JWT-auth')
@Controller('items')
@UseGuards(JwtAuthGuard)
export class ItemsController {
  private readonly logger = new Logger(ItemsController.name);

  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  @ApiOperation({ summary: 'Get items with filtering and pagination' })
  findAll(@Query() query: FindItemsQueryDto) {
    return this.itemsService.findAll(query);
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get items reported by the logged-in user' })
  findMyItems(@Req() request: AuthenticatedRequest) {
    return this.itemsService.findMyItems(request.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an item by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.itemsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Report a lost or found item' })
  create(
    @Body() createItemDto: CreateItemDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.itemsService.create(
      createItemDto,
      request.user.userId,
    );
  }

  @Post(':id/image')
  @ApiOperation({ summary: 'Upload an image for an item you reported' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['image'],
    },
  })
  @UseInterceptors(
    FileInterceptor('image', {
      storage: memoryStorage(),
      limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: 1,
      },
    }),
  )
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    if (!file || !file.buffer || file.size === 0) {
      throw new BadRequestException('Please upload an image');
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new PayloadTooLargeException('Image must not exceed 5 MB');
    }

    // Verify item ownership
    this.itemsService.assertCanUploadImage(
      id,
      request.user.userId,
    );

    // Verify actual image content using magic bytes
    const detectedType = await fileTypeFromBuffer(file.buffer);

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!detectedType || !allowedTypes.includes(detectedType.mime)) {
      throw new BadRequestException(
        'Only JPEG, PNG, and WebP images are allowed',
      );
    }

    const filename = `${randomUUID()}.webp`;
    const uploadDirectory = join(process.cwd(), 'uploads');
    const outputPath = join(uploadDirectory, filename);

    try {
      await mkdir(uploadDirectory, { recursive: true });

      await sharp(file.buffer, {
        limitInputPixels: 40_000_000,
      })
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toFile(outputPath);

      const imageUrl = `/uploads/${filename}`;

      const updatedItem = this.itemsService.addImage(
        id,
        request.user.userId,
        imageUrl,
      );

      return {
        message: 'Image uploaded successfully',
        item: updatedItem,
      };
    } catch (error) {
      await unlink(outputPath).catch(() => undefined);

      this.logger.error(
        `Image upload failed for item ${id}`,
        error instanceof Error ? error.stack : undefined,
      );

      throw error;
    }
  }
}
