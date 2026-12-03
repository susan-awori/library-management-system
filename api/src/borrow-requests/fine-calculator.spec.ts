import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-15T12:00:00.000Z');

  it('charges nothing when a book is returned on time and charges for late days', () => {
    expect(calculateFine(dueDate, dueDate, 1)).toBe(0);
    expect(calculateFine(dueDate, new Date('2026-01-17T12:00:00.000Z'), 1.5)).toBe(3);
  });
});
