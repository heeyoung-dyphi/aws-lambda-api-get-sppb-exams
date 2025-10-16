import { transformExamsResponse } from '../src/utils/transformer.mjs';

describe('transformer functions', () => {
  describe('transformExamsResponse', () => {
    test('should transform backend response to correct format', () => {
      const backendResponse = {
        pagination: {
          total: 2,
          page: 1,
          limit: 10,
        },
        exams: [
          {
            id: 2,
            server_time: '2025-10-12T10:00:00.728Z',
            subject: {
              id: 2,
              number: 'number-001',
              name: '홍길동',
              gender: 'M',
              birthday: '1950-01-01',
            },
            exam_static_balance_side_by_side_elapsed_time: 10000.0,
            exam_static_balance_semi_tandem_elapsed_time: 10000.0,
            exam_static_balance_tandem_elapsed_time: 5641.0,
            exam_gait_speed_elapsed_time: 3900.0,
            exam_gait_speed_2_elapsed_time: 3587.0,
            exam_sit_to_stand_elapsed_time: 6059.0,
            exam_static_balance_side_by_side_finish_condition: 'success',
            exam_static_balance_semi_tandem_finish_condition: 'success',
            exam_static_balance_tandem_finish_condition: 'success',
            exam_sit_to_stand_finish_condition: 'success',
            exam_gait_speed_finish_condition: 'success',
            settings_gait_speed_start_distance: 5,
            settings_gait_speed_end_distance: 1,
            settings_gait_speed_num_of_trials: 2,
            settings_gait_speed_result_preference: 'average',
          },
        ],
      };

      const result = transformExamsResponse(backendResponse);

      // Check pagination
      expect(result.pagination).toEqual({
        total: 2,
        page: 1,
        limit: 10,
      });

      // Check transformed exam data
      expect(result.exams).toHaveLength(1);

      const transformedExam = result.exams[0];

      // Basic info
      expect(transformedExam.test_date_yyyyMMddTHHmmss).toBe('20251012T100000');
      expect(transformedExam.id).toBe('number-001');
      expect(transformedExam.name).toBe('홍길동');
      expect(transformedExam.gender).toBe('M');
      expect(transformedExam.birth).toBe('19500101');

      // SPPB scores
      expect(transformedExam.sppb_score).toBe(11);
      expect(transformedExam.balance_score).toBe(3);
      expect(transformedExam.gait_speed_score).toBe(4);
      expect(transformedExam['5x_sit_to_stand_score']).toBe(4);

      // Times (in seconds)
      expect(transformedExam.side_by_side_time).toBe(10.0);
      expect(transformedExam.semi_tandem_time).toBe(10.0);
      expect(transformedExam.tandem_time).toBe(5.64);
      expect(transformedExam['5x_sit_to_stand_time']).toBe(6.06);

      // Gait speed metrics
      expect(transformedExam.walking_distance).toBe(4);
      expect(transformedExam.walking_time).toBe(3.74);
      expect(transformedExam.gait_speed).toBe(1.07);

      // Age and health metrics
      expect(transformedExam.functional_age).toBeGreaterThan(0);
      expect(transformedExam.frailty_index).toBeGreaterThanOrEqual(0);
      expect(typeof transformedExam.functional_age).toBe('number');
      expect(typeof transformedExam.frailty_index).toBe('number');
    });
  });
});
