import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';

import { Roles } from './common/decorators/roles.decorator';
import {
  ParseAreaPipe,
  Area,
} from './common/pipes/parse-area.pipe';

import { SlowService } from './slow.service';

@Controller()
export class AppController {

  constructor(
    private readonly slowService: SlowService,
  ) {}

  @Get()
  home() {
    return {
      message: 'Addis Eats Day 59 API is running',
    };
  }

  @Get('staff')
  @Roles('staff')
  staff() {
    return {
      message: 'Welcome staff!',
    };
  }

  @Get('area')
  getArea(
    @Query('area', ParseAreaPipe) area: Area,
  ) {
    return {
      area,
    };
  }

  @Get('slow')
  async slow() {
    return this.slowService.waitForSixSeconds();
  }
}