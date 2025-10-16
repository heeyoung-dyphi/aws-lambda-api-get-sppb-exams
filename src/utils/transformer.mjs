import {
  calculateAge,
  calculateFrailtyIndexAndFunctionalAge,
  calculateGaitSpeed,
  getScoreSppb,
} from './calculator.mjs';

const formatDateToYYYYMMDDTHHMMSS = (dateString) => {
  const date = new Date(dateString);
  return (
    date.getUTCFullYear() +
    String(date.getUTCMonth() + 1).padStart(2, '0') +
    String(date.getUTCDate()).padStart(2, '0') +
    'T' +
    String(date.getUTCHours()).padStart(2, '0') +
    String(date.getUTCMinutes()).padStart(2, '0') +
    String(date.getUTCSeconds()).padStart(2, '0')
  );
};

const formatDateToYYYYMMDD = (dateString) => {
  const date = new Date(dateString);
  return (
    date.getUTCFullYear() +
    String(date.getUTCMonth() + 1).padStart(2, '0') +
    String(date.getUTCDate()).padStart(2, '0')
  );
};

/**
 * Transform backend response to API format
 */
export const transformExamsResponse = (backendResponse) => {
  const transformedExams = backendResponse.exams.map((exam) => {
    // Convert server time to yyyyMMddTHHmmss format (assuming UTC timezone)
    const testDate = formatDateToYYYYMMDDTHHMMSS(exam.server_time);

    // Convert birthday to yyyyMMdd format
    const birth = formatDateToYYYYMMDD(exam.subject.birthday);

    // Calculate scores
    const { scoreSppb, scoreGs, scoreSts, scoreSb } = getScoreSppb(exam);

    // Calculate times
    const sideByTime =
      exam.exam_static_balance_side_by_side_elapsed_time === null
        ? null
        : Math.round(
            (exam.exam_static_balance_side_by_side_elapsed_time / 1000) * 100
          ) / 100;

    const semiTandemTime =
      exam.exam_static_balance_semi_tandem_elapsed_time === null
        ? null
        : Math.round(
            (exam.exam_static_balance_semi_tandem_elapsed_time / 1000) * 100
          ) / 100;

    const tandemTime =
      exam.exam_static_balance_tandem_elapsed_time === null
        ? null
        : Math.round(
            (exam.exam_static_balance_tandem_elapsed_time / 1000) * 100
          ) / 100;

    const sitToStandTime =
      exam.exam_sit_to_stand_elapsed_time === null
        ? null
        : Math.round((exam.exam_sit_to_stand_elapsed_time / 1000) * 100) / 100;

    // Calculate gait speed metrics
    const { distance, elapsedTime, gaitSpeed } = calculateGaitSpeed(exam);
    const walkingTime =
      elapsedTime === null ? null : Math.round(elapsedTime * 100) / 100;

    // Calculate age, frailty index and functional age
    const age = calculateAge(exam.subject.birthday);
    const { frailtyIndex, functionalAge } =
      calculateFrailtyIndexAndFunctionalAge({
        staticBalanceScore: scoreSb,
        sitToStandScore: scoreSts,
        gaitSpeedScore: scoreGs,
        age: age,
      });

    return {
      test_date_yyyyMMddTHHmmss: testDate,
      id: exam.subject.number,
      name: exam.subject.name,
      gender: exam.subject.gender,
      birth: birth,
      sppb_score: scoreSppb,
      balance_score: scoreSb,
      gait_speed_score: scoreGs,
      '5x_sit_to_stand_score': scoreSts,
      side_by_side_time: sideByTime,
      semi_tandem_time: semiTandemTime,
      tandem_time: tandemTime,
      walking_distance: distance,
      walking_time: walkingTime,
      gait_speed: gaitSpeed,
      '5x_sit_to_stand_time': sitToStandTime,
      functional_age: functionalAge,
      frailty_index: frailtyIndex,
    };
  });

  return {
    pagination: backendResponse.pagination,
    exams: transformedExams,
  };
};
