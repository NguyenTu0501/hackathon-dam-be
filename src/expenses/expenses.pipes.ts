import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import {
  CreateExpenseDto,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  UpdateExpenseDto,
} from './expense.types.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidCategory(value: unknown): value is ExpenseCategory {
  return (
    typeof value === 'string' &&
    (EXPENSE_CATEGORIES as readonly string[]).includes(value)
  );
}

function validateTitle(raw: unknown, errors: string[]): string | undefined {
  if (typeof raw !== 'string') {
    errors.push('title phải là chuỗi');
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    errors.push('title không được trống');
    return undefined;
  }
  if (trimmed.length > 100) {
    errors.push('title tối đa 100 ký tự');
    return undefined;
  }
  return trimmed;
}

function validateAmount(raw: unknown, errors: string[]): number | undefined {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1) {
    errors.push('amount phải là số nguyên >= 1');
    return undefined;
  }
  return raw;
}

function validateCategory(
  raw: unknown,
  errors: string[],
): ExpenseCategory | undefined {
  if (!isValidCategory(raw)) {
    errors.push('category phải là food, transport, study hoặc other');
    return undefined;
  }
  return raw;
}

function validatePaidBy(raw: unknown, errors: string[]): string | undefined {
  if (typeof raw !== 'string') {
    errors.push('paidBy phải là chuỗi');
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    errors.push('paidBy không được trống');
    return undefined;
  }
  return trimmed;
}

function validateNote(raw: unknown, errors: string[]): string | undefined {
  if (typeof raw !== 'string') {
    errors.push('note phải là chuỗi');
    return undefined;
  }
  return raw.trim();
}

/** Validates that `:id` route param is a positive integer. */
@Injectable()
export class ParsePositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^\d+$/.test(value)) {
      throw new BadRequestException(['id phải là số nguyên dương']);
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      throw new BadRequestException(['id phải là số nguyên dương']);
    }
    return parsed;
  }
}

/** Validates and whitelists body for `POST /expenses`. */
@Injectable()
export class CreateExpensePipe implements PipeTransform<unknown, CreateExpenseDto> {
  transform(value: unknown): CreateExpenseDto {
    if (!isPlainObject(value)) {
      throw new BadRequestException(['Dữ liệu gửi lên phải là object']);
    }

    const errors: string[] = [];
    const title =
      value.title === undefined
        ? (errors.push('title không được trống'), undefined)
        : validateTitle(value.title, errors);
    const amount =
      value.amount === undefined
        ? (errors.push('amount là bắt buộc'), undefined)
        : validateAmount(value.amount, errors);
    const category =
      value.category === undefined
        ? (errors.push('category là bắt buộc'), undefined)
        : validateCategory(value.category, errors);
    const paidBy =
      value.paidBy === undefined
        ? (errors.push('paidBy không được trống'), undefined)
        : validatePaidBy(value.paidBy, errors);
    const note =
      value.note === undefined ? undefined : validateNote(value.note, errors);

    if (
      errors.length > 0 ||
      !title ||
      amount === undefined ||
      !category ||
      !paidBy
    ) {
      throw new BadRequestException(errors);
    }

    return note !== undefined
      ? { title, amount, category, paidBy, note }
      : { title, amount, category, paidBy };
  }
}

/** Validates and whitelists partial body for `PATCH /expenses/:id`. */
@Injectable()
export class UpdateExpensePipe implements PipeTransform<unknown, UpdateExpenseDto> {
  transform(value: unknown): UpdateExpenseDto {
    if (!isPlainObject(value)) {
      throw new BadRequestException(['Dữ liệu gửi lên phải là object']);
    }

    const errors: string[] = [];
    const dto: UpdateExpenseDto = {};

    if (value.title !== undefined) {
      const title = validateTitle(value.title, errors);
      if (title !== undefined) dto.title = title;
    }

    if (value.amount !== undefined) {
      const amount = validateAmount(value.amount, errors);
      if (amount !== undefined) dto.amount = amount;
    }

    if (value.category !== undefined) {
      const category = validateCategory(value.category, errors);
      if (category !== undefined) dto.category = category;
    }

    if (value.paidBy !== undefined) {
      const paidBy = validatePaidBy(value.paidBy, errors);
      if (paidBy !== undefined) dto.paidBy = paidBy;
    }

    if (value.note !== undefined) {
      const note = validateNote(value.note, errors);
      if (note !== undefined) dto.note = note;
    }

    if (value.settled !== undefined) {
      if (typeof value.settled !== 'boolean') {
        errors.push('settled phải là boolean');
      } else {
        dto.settled = value.settled;
      }
    }

    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }

    return dto;
  }
}

/** Validates optional `?category=` query param. */
@Injectable()
export class ParseCategoryQueryPipe
  implements PipeTransform<unknown, ExpenseCategory | undefined>
{
  transform(value: unknown): ExpenseCategory | undefined {
    if (value === undefined || value === '') {
      return undefined;
    }
    if (!isValidCategory(value)) {
      throw new BadRequestException([
        'category phải là food, transport, study hoặc other',
      ]);
    }
    return value;
  }
}
