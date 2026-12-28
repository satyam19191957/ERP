
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

// Import vendor service and DTOs
import { VendorsService } from './vendors.service.js';
import { CreateVendorDto } from './dto/create-vendor.dto.js';
import { UpdateVendorDto } from './dto/update-vendor.dto.js';

// Import authentication and permission guards
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';

// Import custom decorator to specify required permissions
import { RequireGrants } from '../auth/decorators/require-grants.decorator.js';

// Base route: /api/v1/vendors
@Controller('vendors')

// Protect all vendor endpoints with JWT authentication and permission checking
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  // POST /api/v1/vendors
  // Only users with purchase:operate permission can create vendors
  @Post()
  @RequireGrants('purchase:operate')
  create(@Body() dto: CreateVendorDto) {
    // Pass vendor details to the service for creation
    return this.vendorsService.create(dto);
  }

  // GET /api/v1/vendors
  // Users with master:read permission can view all vendors
  @Get()
  @RequireGrants('master:read')
  findAll() {
    return this.vendorsService.findAll();
  }

  // GET /api/v1/vendors/:id
  // View a single vendor using its ID
  @Get(':id')
  @RequireGrants('master:read')
  findOne(@Param('id') id: string) {
    return this.vendorsService.findOne(id);
  }

  // PATCH /api/v1/vendors/:id
  // Only users with purchase:operate permission can update vendors
  @Patch(':id')
  @RequireGrants('purchase:operate')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateVendorDto,
  ) {
    // Pass vendor ID and updated details to the service
    return this.vendorsService.update(id, dto);
  }
}
