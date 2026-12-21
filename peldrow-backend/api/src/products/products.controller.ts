
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ProductsService } from './products.service.js';

// Defines the base route for all product-related APIs.
// All endpoints in this controller start with /products.
@Controller('products')
export class ProductsController {

  // Inject ProductsService to access product business logic.
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  // GET /api/v1/products
  // Retrieves all products from the ProductsService.
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // GET /api/v1/products/:id
  // Retrieves a single product using its ID.
  @Get(':id')
  findOne(@Param('id') id: string) {

    // @Param('id') extracts the ID from the URL.
    return this.productsService.findOne(id);
  }

  // POST /api/v1/products
  // Receives product details from the request body and creates a product.
  @Post()
  create(@Body() dto: CreateProductDto) {

    // @Body() extracts the JSON request body.
    // CreateProductDto defines and validates the incoming fields.
    // The service performs business validations and creates the product.
    return this.productsService.create(dto);
  }
}
