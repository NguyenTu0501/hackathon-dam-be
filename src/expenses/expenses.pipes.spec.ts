import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  CreateExpensePipe,
  ParseCategoryQueryPipe,
  ParsePositiveIntPipe,
  UpdateExpensePipe,
} from './expenses.pipes.js';

describe('Expenses Pipes', () => {
  const createPipe = new CreateExpensePipe();
  const updatePipe = new UpdateExpensePipe();
  const idPipe = new ParsePositiveIntPipe();
  const categoryPipe = new ParseCategoryQueryPipe();

  it('trims title and strips unknown fields on create', () => {
    const result = createPipe.transform({
      title: '  Ăn trưa  ',
      amount: 45000,
      category: 'food',
      isAdmin: true,
      id: 999,
      settled: true,
    });

    expect(result).toEqual({
      title: 'Ăn trưa',
      amount: 45000,
      category: 'food',
    });
  });

  it('rejects empty title, string amount, non-positive amount, and invalid category', () => {
    expect(() =>
      createPipe.transform({ title: '   ', amount: 1000, category: 'food' }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({ title: 'Test', amount: '45000', category: 'food' }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({ title: 'Test', amount: 0, category: 'food' }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({ title: 'Test', amount: 1000, category: 'shopping' }),
    ).toThrow(BadRequestException);
  });

  it('validates partial update and strips unknown fields', () => {
    expect(
      updatePipe.transform({ settled: true, isAdmin: true }),
    ).toEqual({ settled: true });

    expect(() => updatePipe.transform({ amount: 0 })).toThrow(BadRequestException);
    expect(() => updatePipe.transform({ settled: 'true' })).toThrow(
      BadRequestException,
    );
  });

  it('validates positive integer ids and optional category query', () => {
    expect(idPipe.transform('12')).toBe(12);
    expect(() => idPipe.transform('abc')).toThrow(BadRequestException);
    expect(() => idPipe.transform('0')).toThrow(BadRequestException);

    expect(categoryPipe.transform(undefined)).toBeUndefined();
    expect(categoryPipe.transform('transport')).toBe('transport');
    expect(() => categoryPipe.transform('invalid')).toThrow(BadRequestException);
  });
});
