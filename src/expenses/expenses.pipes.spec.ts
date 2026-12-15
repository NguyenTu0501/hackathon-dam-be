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

  it('trims title/paidBy/note and strips unknown fields on create', () => {
    const result = createPipe.transform({
      title: '  Ăn trưa  ',
      amount: 45000,
      category: 'food',
      paidBy: '  An  ',
      note: '  Bún bò Huế  ',
      isAdmin: true,
      id: 999,
      settled: true,
    });

    expect(result).toEqual({
      title: 'Ăn trưa',
      amount: 45000,
      category: 'food',
      paidBy: 'An',
      note: 'Bún bò Huế',
    });
  });

  it('allows optional and empty note on create', () => {
    expect(
      createPipe.transform({
        title: 'Ăn trưa',
        amount: 45000,
        category: 'food',
        paidBy: 'An',
      }),
    ).toEqual({
      title: 'Ăn trưa',
      amount: 45000,
      category: 'food',
      paidBy: 'An',
    });

    expect(
      createPipe.transform({
        title: 'Ăn trưa',
        amount: 45000,
        category: 'food',
        paidBy: 'An',
        note: '   ',
      }),
    ).toEqual({
      title: 'Ăn trưa',
      amount: 45000,
      category: 'food',
      paidBy: 'An',
      note: '',
    });
  });

  it('rejects missing/empty paidBy, non-string note, empty title, invalid amount/category', () => {
    expect(() =>
      createPipe.transform({ title: 'Test', amount: 1000, category: 'food' }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({
        title: 'Test',
        amount: 1000,
        category: 'food',
        paidBy: '   ',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({
        title: 'Test',
        amount: 1000,
        category: 'food',
        paidBy: 'An',
        note: 123,
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({
        title: '   ',
        amount: 1000,
        category: 'food',
        paidBy: 'An',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({
        title: 'Test',
        amount: '45000',
        category: 'food',
        paidBy: 'An',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({
        title: 'Test',
        amount: 0,
        category: 'food',
        paidBy: 'An',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      createPipe.transform({
        title: 'Test',
        amount: 1000,
        category: 'shopping',
        paidBy: 'An',
      }),
    ).toThrow(BadRequestException);
  });

  it('validates partial update with paidBy and note, and strips unknown fields', () => {
    expect(
      updatePipe.transform({
        settled: true,
        paidBy: '  Bình  ',
        note: '',
        isAdmin: true,
      }),
    ).toEqual({ settled: true, paidBy: 'Bình', note: '' });

    expect(() => updatePipe.transform({ paidBy: '   ' })).toThrow(
      BadRequestException,
    );
    expect(() => updatePipe.transform({ note: 456 })).toThrow(
      BadRequestException,
    );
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
