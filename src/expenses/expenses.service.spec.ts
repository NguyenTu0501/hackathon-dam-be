import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { ExpensesService } from './expenses.service.js';

describe('ExpensesService', () => {
  let service: ExpensesService;

  beforeEach(() => {
    service = new ExpensesService();
  });

  it('creates expenses with auto-incrementing id and settled = false', () => {
    const first = service.create({
      title: 'Ăn trưa',
      amount: 45000,
      category: 'food',
    });
    const second = service.create({
      title: 'Đi Grab',
      amount: 32000,
      category: 'transport',
    });

    expect(first).toEqual({
      id: 1,
      title: 'Ăn trưa',
      amount: 45000,
      category: 'food',
      settled: false,
    });
    expect(second.id).toBe(2);
    expect(second.settled).toBe(false);
  });

  it('rejects duplicate titles case-insensitively with 409', () => {
    service.create({ title: 'Sách Clean Code', amount: 120000, category: 'study' });

    expect(() =>
      service.create({
        title: 'SÁCH CLEAN CODE',
        amount: 120000,
        category: 'study',
      }),
    ).toThrow(ConflictException);
  });

  it('filters expenses by category', () => {
    service.create({ title: 'Ăn trưa', amount: 45000, category: 'food' });
    service.create({ title: 'Đi Grab', amount: 32000, category: 'transport' });

    const transport = service.findAll('transport');
    expect(transport).toHaveLength(1);
    expect(transport[0].title).toBe('Đi Grab');
  });

  it('updates only provided fields and checks duplicate title against other items', () => {
    const a = service.create({ title: 'Khoản A', amount: 10000, category: 'other' });
    const b = service.create({ title: 'Khoản B', amount: 20000, category: 'food' });

    const patched = service.update(a.id, { settled: true });
    expect(patched).toEqual({
      id: a.id,
      title: 'Khoản A',
      amount: 10000,
      category: 'other',
      settled: true,
    });

    expect(() => service.update(b.id, { title: 'khoản a' })).toThrow(
      ConflictException,
    );
  });

  it('throws 404 when finding, updating, or removing a missing id', () => {
    expect(() => service.findOne(999)).toThrow(NotFoundException);
    expect(() => service.update(999, { settled: true })).toThrow(NotFoundException);
    expect(() => service.remove(999)).toThrow(NotFoundException);
  });

  it('computes summary with all 4 categories initialized to 0', () => {
    const first = service.create({ title: 'Ăn trưa', amount: 45000, category: 'food' });
    service.create({ title: 'Ăn tối', amount: 45000, category: 'food' });
    service.create({ title: 'Grab', amount: 32000, category: 'transport' });
    service.update(first.id, { settled: true });

    expect(service.getSummary()).toEqual({
      count: 3,
      total: 122000,
      unsettled: 77000,
      byCategory: {
        food: 90000,
        transport: 32000,
        study: 0,
        other: 0,
      },
    });
  });
});
