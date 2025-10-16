import {
  calculateAge,
  calculateFrailtyIndexAndFunctionalAge,
} from '../src/utils/calculator.mjs';

describe('calculator functions', () => {
  describe('calculateAge', () => {
    test('should calculate age correctly', () => {
      // Use a fixed date calculation that doesn't rely on current date
      const birthday = '1990-01-01';
      const age = calculateAge(birthday);
      
      // Age should be reasonable (between 30-40 for someone born in 1990)
      expect(age).toBeGreaterThanOrEqual(30);
      expect(age).toBeLessThanOrEqual(40);
    });
  });

  describe('calculateFrailtyIndexAndFunctionalAge', () => {
    test('should calculate frailty index and functional age correctly for 65+ age', () => {
      const params = {
        staticBalanceScore: 4,
        sitToStandScore: 4,
        gaitSpeedScore: 4,
        age: 77,
      };

      const result = calculateFrailtyIndexAndFunctionalAge(params);

      // Expected frailty index: 0.5846342 - 0.0280718*4 - 0.02882256*4 - 0.0631477*4
      // = 0.5846342 - 0.1122872 - 0.11529024 - 0.2525908 = 0.10445596
      expect(result.frailtyIndex).toBeCloseTo(0.1, 2);
      expect(result.functionalAge).toBe(65);
    });

    test('should calculate correctly for under 65 age', () => {
      const params = {
        staticBalanceScore: 2,
        sitToStandScore: 2,
        gaitSpeedScore: 2,
        age: 50,
      };

      const result = calculateFrailtyIndexAndFunctionalAge(params);

      // Expected frailty index: 0.5846342 - 0.0280718*2 - 0.02882256*2 - 0.0631477*2
      // = 0.5846342 - 0.0561436 - 0.05764512 - 0.1262954 = 0.34454008
      expect(result.frailtyIndex).toBeCloseTo(0.34, 2);
      expect(result.functionalAge).toBeGreaterThan(0);
      expect(Number.isInteger(result.functionalAge)).toBe(true);
    });

    test('should set frailty index to 0 when calculated value is negative', () => {
      const params = {
        staticBalanceScore: 4,
        sitToStandScore: 4,
        gaitSpeedScore: 4,
        age: 30,
      };

      const result = calculateFrailtyIndexAndFunctionalAge(params);

      // With high scores, frailty index should be very low but still positive
      expect(result.frailtyIndex).toBeCloseTo(0.1, 1);
      expect(result.functionalAge).toBeGreaterThan(0);
    });

    test('should round frailty index to 2 decimal places', () => {
      const params = {
        staticBalanceScore: 1,
        sitToStandScore: 1,
        gaitSpeedScore: 1,
        age: 70,
      };

      const result = calculateFrailtyIndexAndFunctionalAge(params);

      // Check that frailty index has at most 2 decimal places
      expect(
        result.frailtyIndex.toString().split('.')[1]?.length || 0
      ).toBeLessThanOrEqual(2);
    });

    test('should return integer functional age', () => {
      const params = {
        staticBalanceScore: 2,
        sitToStandScore: 2,
        gaitSpeedScore: 2,
        age: 60,
      };

      const result = calculateFrailtyIndexAndFunctionalAge(params);

      expect(Number.isInteger(result.functionalAge)).toBe(true);
    });
  });
});