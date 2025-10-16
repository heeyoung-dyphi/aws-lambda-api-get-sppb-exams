import { calculateGaitSpeed, getScoreSppb } from '../src/utils/calculator.mjs';

describe('gait speed and SPPB scoring functions', () => {
  describe('calculateGaitSpeed', () => {
    test('should calculate gait speed correctly for single trial', () => {
      const exam = {
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 1,
        exam_gait_speed_elapsed_time: 5000,
      };

      const result = calculateGaitSpeed(exam);

      expect(result.distance).toBe(4);
      expect(result.elapsedTime).toBe(5);
      expect(result.gaitSpeed).toBe(0.8);
    });

    test('should calculate gait speed for two trials with average preference', () => {
      const exam = {
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 2,
        settings_gait_speed_result_preference: 'average',
        exam_gait_speed_elapsed_time: 4000,
        exam_gait_speed_2_elapsed_time: 6000,
      };

      const result = calculateGaitSpeed(exam);

      expect(result.distance).toBe(4);
      expect(result.elapsedTime).toBe(5);
      expect(result.gaitSpeed).toBe(0.8);
    });

    test('should calculate gait speed for two trials with fastest preference', () => {
      const exam = {
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 2,
        settings_gait_speed_result_preference: 'fastest',
        exam_gait_speed_elapsed_time: 4000,
        exam_gait_speed_2_elapsed_time: 6000,
      };

      const result = calculateGaitSpeed(exam);

      expect(result.distance).toBe(4);
      expect(result.elapsedTime).toBe(4);
      expect(result.gaitSpeed).toBe(1);
    });

    test('should handle null elapsed times', () => {
      const exam = {
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 1,
        exam_gait_speed_elapsed_time: null,
      };

      const result = calculateGaitSpeed(exam);

      expect(result.distance).toBe(4);
      expect(result.elapsedTime).toBe(null);
      expect(result.gaitSpeed).toBe(null);
    });

    test('should handle second trial failure', () => {
      const exam = {
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 2,
        exam_gait_speed_elapsed_time: 5000,
        exam_gait_speed_2_elapsed_time: null,
      };

      const result = calculateGaitSpeed(exam);

      expect(result.distance).toBe(4);
      expect(result.elapsedTime).toBe(5);
      expect(result.gaitSpeed).toBe(0.8);
    });

    test('should throw error for invalid num_of_trials', () => {
      const exam = {
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 3,
        exam_gait_speed_elapsed_time: 5000,
      };

      expect(() => calculateGaitSpeed(exam)).toThrow('Internal Server Error');
    });
  });

  describe('getScoreSppb integration test', () => {
    test('should calculate complete SPPB scores', () => {
      const exam = {
        // Gait speed data
        settings_gait_speed_start_distance: 5,
        settings_gait_speed_end_distance: 1,
        settings_gait_speed_num_of_trials: 2,
        exam_gait_speed_elapsed_time: 3900.0,
        exam_gait_speed_2_elapsed_time: 3587.0,
        settings_gait_speed_result_preference: 'average',

        // Static balance data
        exam_static_balance_side_by_side_finish_condition: 'success',
        exam_static_balance_side_by_side_elapsed_time: 10000,
        exam_static_balance_semi_tandem_finish_condition: 'success',
        exam_static_balance_semi_tandem_elapsed_time: 10000,
        exam_static_balance_tandem_finish_condition: 'success',
        exam_static_balance_tandem_elapsed_time: 5641.0,

        // Sit to stand data
        exam_sit_to_stand_finish_condition: 'success',
        exam_sit_to_stand_elapsed_time: 6059.0,
      };

      const result = getScoreSppb(exam);

      const { distance, elapsedTime, gaitSpeed } = calculateGaitSpeed(exam);

      expect(result.scoreGs).toBe(4);
      expect(result.scoreSb).toBe(3);
      expect(result.scoreSts).toBe(4);
      expect(result.scoreSppb).toBe(11);
    });
  });
});
