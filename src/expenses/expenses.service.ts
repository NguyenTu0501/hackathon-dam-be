import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateExpenseDto,
  Expense,
  ExpenseCategory,
  ExpenseSummary,
  UpdateExpenseDto,
} from './expense.types.js';

/**
 * In-memory store and business logic for group expenses.
 */
@Injectable()
export class ExpensesService {
  private readonly expenses: Expense[] = [];
  private nextId = 1;

  findAll(category?: ExpenseCategory): Expense[] {
    if (category) {
      return this.expenses.filter((item) => item.category === category);
    }
    return [...this.expenses];
  }

  findOne(id: number): Expense {
    const found = this.expenses.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException([`Không tìm thấy khoản chi với id ${id}`]);
    }
    return found;
  }

  getSummary(): ExpenseSummary {
    const byCategory: Record<ExpenseCategory, number> = {
      food: 0,
      transport: 0,
      study: 0,
      other: 0,
    };

    let total = 0;
    let unsettled = 0;

    for (const item of this.expenses) {
      total += item.amount;
      if (!item.settled) {
        unsettled += item.amount;
      }
      byCategory[item.category] += item.amount;
    }

    return {
      count: this.expenses.length,
      total,
      unsettled,
      byCategory,
    };
  }

  create(dto: CreateExpenseDto): Expense {
    this.ensureUniqueTitle(dto.title);

    const created: Expense = {
      id: this.nextId++,
      title: dto.title,
      amount: dto.amount,
      category: dto.category,
      paidBy: dto.paidBy,
      note: dto.note ?? '',
      settled: false,
    };
    this.expenses.push(created);
    return created;
  }

  update(id: number, dto: UpdateExpenseDto): Expense {
    const expense = this.findOne(id);

    if (dto.title !== undefined) {
      this.ensureUniqueTitle(dto.title, id);
      expense.title = dto.title;
    }
    if (dto.amount !== undefined) {
      expense.amount = dto.amount;
    }
    if (dto.category !== undefined) {
      expense.category = dto.category;
    }
    if (dto.paidBy !== undefined) {
      expense.paidBy = dto.paidBy;
    }
    if (dto.note !== undefined) {
      expense.note = dto.note;
    }
    if (dto.settled !== undefined) {
      expense.settled = dto.settled;
    }

    return expense;
  }

  remove(id: number): void {
    const index = this.expenses.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException([`Không tìm thấy khoản chi với id ${id}`]);
    }
    this.expenses.splice(index, 1);
  }

  private ensureUniqueTitle(title: string, excludeId?: number): void {
    const normalized = title.toLowerCase();
    const duplicate = this.expenses.some(
      (item) =>
        item.id !== excludeId && item.title.toLowerCase() === normalized,
    );
    if (duplicate) {
      throw new ConflictException(['Khoản chi với title này đã tồn tại']);
    }
  }
}
