import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type {
  CreateExpenseDto,
  Expense,
  ExpenseCategory,
  ExpenseSummary,
  UpdateExpenseDto,
} from './expense.types.js';
import {
  CreateExpensePipe,
  ParseCategoryQueryPipe,
  ParsePositiveIntPipe,
  UpdateExpensePipe,
} from './expenses.pipes.js';
import { ExpensesService } from './expenses.service.js';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  findAll(
    @Query('category', ParseCategoryQueryPipe) category?: ExpenseCategory,
  ): Expense[] {
    return this.expensesService.findAll(category);
  }

  @Get('summary')
  getSummary(): ExpenseSummary {
    return this.expensesService.getSummary();
  }

  @Get(':id')
  findOne(@Param('id', ParsePositiveIntPipe) id: number): Expense {
    return this.expensesService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body(CreateExpensePipe) dto: CreateExpenseDto): Expense {
    return this.expensesService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body(UpdateExpensePipe) dto: UpdateExpenseDto,
  ): Expense {
    return this.expensesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParsePositiveIntPipe) id: number): void {
    this.expensesService.remove(id);
  }
}
