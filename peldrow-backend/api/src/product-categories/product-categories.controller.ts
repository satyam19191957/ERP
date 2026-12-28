
// Import decorators used to handle HTTP requests and route parameters.
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

// Import the DTO used to validate category creation data.
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';

// Import the DTO used to validate category update data.
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';

// Import the service containing product category business logic.
import { ProductCategoriesService } from './product-categories.service.js';

// Set the common route prefix for all endpoints in this controller.
// All endpoints start with /api/v1/product-categories.
@Controller('product-categories')
export class ProductCategoriesController {
  // Inject ProductCategoriesService to handle category operations.
  constructor(
    private readonly productCategoriesService: ProductCategoriesService,
  ) {}

  // GET /api/v1/product-categories
  // Retrieve all product categories.
  @Get()
  findAll() {
    // Delegate the request to the service.
    return this.productCategoriesService.findAll();
  }

  // POST /api/v1/product-categories
  // Create a new product category.
  @Post()
  create(@Body() dto: CreateProductCategoryDto) {
    // @Body() extracts the JSON request body.
    // The DTO defines the validation rules for the incoming data.
    return this.productCategoriesService.create(dto);
  }

  // PATCH /api/v1/product-categories/:id
  // Update an existing product category using its ID.
  @Patch(':id')
  update(
    // @Param('id') extracts the category ID from the URL.
    @Param('id') id: string,

    // @Body() extracts and validates the update request data.
    @Body() dto: UpdateProductCategoryDto,
  ) {
    // Delegate the update operation to the service.
    return this.productCategoriesService.update(id, dto);
  }
}
