import { ServerError } from '../core/error.mjs';

/**
 * Calculate age from birthday
 */
export const calculateAge = (birthday) => {
  const today = new Date();
  const birthDate = new Date(birthday);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

/**
 * Calculate frailty index and functional age
 */
export const calculateFrailtyIndexAndFunctionalAge = (params) => {
  let frailtyIndex =
    0.5846342 -
    0.0280718 * params.staticBalanceScore -
    0.02882256 * params.sitToStandScore -
    0.0631477 * params.gaitSpeedScore;

  frailtyIndex = frailtyIndex < 0 ? 0 : frailtyIndex;

  const functionalAge = Math.floor(
    Math.sqrt(params.age * (20 + 110 * Math.sqrt(frailtyIndex)))
  );

  return {
    frailtyIndex: Math.round(frailtyIndex * 100) / 100,
    functionalAge,
  };
};

/**
 * Calculate gait speed from exam data
 */
export const calculateGaitSpeed = (exam) => {
  const startDistance =
    exam.settings_gait_speed_start_distance ||
    exam.settings_start_distance ||
    0;
  const endDistance =
    exam.settings_gait_speed_end_distance || exam.settings_end_distance || 0;
  const numOfTrials =
    exam.settings_gait_speed_num_of_trials || exam.settings_num_of_trials || 1;
  const resultPreference =
    exam.settings_gait_speed_result_preference ||
    exam.settings_result_preference ||
    'average';
  const examElapsedTime =
    exam.exam_gait_speed_elapsed_time || exam.exam_elapsed_time || null;
  const exam2ElapsedTime =
    exam.exam_gait_speed_2_elapsed_time || exam.exam_2_elapsed_time || null;

  const distance = Math.abs(startDistance - endDistance);
  let elapsedTime = null;

  if (numOfTrials === 1) {
    elapsedTime = examElapsedTime === null ? null : examElapsedTime / 1000;
  } else if (numOfTrials === 2) {
    const elapsedTime1 =
      examElapsedTime === null ? null : examElapsedTime / 1000;
    const elapsedTime2 =
      exam2ElapsedTime === null ? null : exam2ElapsedTime / 1000;

    if (elapsedTime1 === null && elapsedTime2 === null) {
      elapsedTime = null;
    } else if (elapsedTime1 !== null && elapsedTime2 === null) {
      elapsedTime = elapsedTime1;
    } else if (elapsedTime1 !== null && elapsedTime2 !== null) {
      if (resultPreference === 'fastest') {
        elapsedTime = Math.min(elapsedTime1, elapsedTime2);
      } else {
        elapsedTime = (elapsedTime1 + elapsedTime2) / 2;
      }
    }
  } else {
    throw new ServerError('Internal Server Error');
  }

  const gaitSpeed =
    elapsedTime === null
      ? null
      : Math.round((distance / elapsedTime) * 100) / 100;

  return { distance, elapsedTime, gaitSpeed };
};

/**
 * Get SPPB static balance score
 */
const getScoreSppbStaticBalanceExam = (exam) => {
  let scoreSideBySide = 0;
  let scoreSemiTandem = 0;
  let scoreTandem = 0;

  // Side by side
  if (
    exam.exam_static_balance_side_by_side_finish_condition === 'success' &&
    exam.exam_static_balance_side_by_side_elapsed_time
  ) {
    scoreSideBySide =
      exam.exam_static_balance_side_by_side_elapsed_time / 1000 >= 10 ? 1 : 0;
  }

  // Semi tandem
  if (
    exam.exam_static_balance_semi_tandem_finish_condition === 'success' &&
    exam.exam_static_balance_semi_tandem_elapsed_time
  ) {
    scoreSemiTandem =
      exam.exam_static_balance_semi_tandem_elapsed_time / 1000 >= 10 ? 1 : 0;
  }

  // Tandem
  if (
    exam.exam_static_balance_tandem_finish_condition === 'success' &&
    exam.exam_static_balance_tandem_elapsed_time
  ) {
    const tandemTime = exam.exam_static_balance_tandem_elapsed_time / 1000;
    if (tandemTime < 3) {
      scoreTandem = 0;
    } else if (tandemTime < 10) {
      scoreTandem = 1;
    } else {
      scoreTandem = 2;
    }
  }

  return scoreSideBySide + scoreSemiTandem + scoreTandem;
};

/**
 * Get SPPB gait speed score
 */
const getScoreSppbGaitSpeedExam = (exam) => {
  const { distance, elapsedTime } = calculateGaitSpeed(exam);

  if (!elapsedTime) return 0;

  if (distance === 4.0) {
    if (elapsedTime < 4.82) return 4;
    else if (elapsedTime <= 6.2) return 3;
    else if (elapsedTime <= 8.7) return 2;
    else return 1;
  } else if (distance === 3.0) {
    if (elapsedTime < 3.62) return 4;
    else if (elapsedTime <= 4.65) return 3;
    else if (elapsedTime <= 6.52) return 2;
    else return 1;
  } else if (distance === 2.4) {
    if (elapsedTime < 2.89) return 4;
    else if (elapsedTime <= 3.72) return 3;
    else if (elapsedTime <= 5.22) return 2;
    else return 1;
  } else {
    return 0;
  }
};

/**
 * Get SPPB sit to stand score
 */
const getScoreSppbSitToStandExam = (exam) => {
  if (
    exam.exam_sit_to_stand_finish_condition === 'success' &&
    exam.exam_sit_to_stand_elapsed_time
  ) {
    const elapsedTime = exam.exam_sit_to_stand_elapsed_time / 1000;

    if (elapsedTime >= 60) return 0;
    else if (elapsedTime >= 16.7) return 1;
    else if (elapsedTime >= 13.7) return 2;
    else if (elapsedTime >= 11.2) return 3;
    else return 4;
  }
  return 0;
};

/**
 * Get all SPPB scores
 */
export const getScoreSppb = (exam) => {
  const scoreGs = getScoreSppbGaitSpeedExam(exam);
  const scoreSts = getScoreSppbSitToStandExam(exam);
  const scoreSb = getScoreSppbStaticBalanceExam(exam);
  const scoreSppb = scoreGs + scoreSts + scoreSb;

  return {
    scoreSppb,
    scoreGs,
    scoreSts,
    scoreSb,
  };
};
