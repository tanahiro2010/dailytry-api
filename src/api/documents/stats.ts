const COMPLETED_TODO_COUNT_FIELDS = `
  termStartedOn
  completedTodoTeachingCount
  completedTodoExamCount
  completedTodoHomeworkCount
  completedTodoNonClassCount
  completedTodoSelfStudyingCount
  completedTodoJapaneseCount
  completedTodoMathCount
  completedTodoEnglishCount
  completedTodoScienceCount
  completedTodoSocialStudiesCount
  completedTodoInformationCount
  completedTodoOtherSubjectCount
  completedTodoAlmostCount
  completedTodoUnderstandCount
  completedTodoPerfectCount
`;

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

export const COMPLETED_TODO_COUNTS = `
  query CompletedTodoCounts($studentId: ID!) {
    student(id: $studentId) {
      totalCompletedTodoCount
      monthlyCompletedTodoCountList {
        ${COMPLETED_TODO_COUNT_FIELDS}
      }
    }
    completedTodoTotalSummary {
      completedTodoTeachingCount
      completedTodoExamCount
      completedTodoHomeworkCount
    }
  }
`;

export const COMPLETED_TODO_COUNT_SUMMARIES = `
  query CompletedTodoCountSummaries($studentId: ID!, $semiAnnualFlg: Boolean!) {
    annuallyCompletedTodoCountList(studentId: $studentId, semiAnnualFlg: $semiAnnualFlg) {
      ${COMPLETED_TODO_COUNT_FIELDS}
    }
  }
`;
