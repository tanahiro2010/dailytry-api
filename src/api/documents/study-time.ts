export const STUDY_TIME = `
  query StudyTime($studentId: ID!) {
    student(id: $studentId) {
      totalStudyTime
      monthlyStudyTimeList {
        termStartedOn
        teachingTotalTime
        selfStudyingTotalTime
      }
    }
  }
`;

export const STUDY_TIME_SUMMARIES = `
  query StudyTimeSummaries($studentId: ID!, $semiAnnualFlg: Boolean!) {
    studyTimeAnnualSummaries(studentId: $studentId, semiAnnualFlg: $semiAnnualFlg) {
      termStartedOn
      teachingTotalTime
      selfStudyingTotalTime
    }
  }
`;
