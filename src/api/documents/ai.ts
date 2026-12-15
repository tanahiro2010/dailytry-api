export const SIMILAR_QUESTIONS_FOR_MATERIAL = `
  query SimilarQuestionsForMaterial(
    $externalMaterialId: ID!
    $gradeCode: String!
    $difficulty: QuestionDifficultyEnum
    $first: Int
    $after: String
  ) {
    searchSimilarQuestionsForExternalMaterial(
      externalMaterialId: $externalMaterialId
      gradeCode: $gradeCode
      difficulty: $difficulty
      first: $first
      after: $after
    ) {
      nodes {
        id
        displayNumber
        startPageNumber
        mainQuestionNumber
        isBookmarked
        questionImages {
          image
          displayNumber
        }
        textbook {
          id
          title
          image
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

export const UNIT_POINT_IMAGES = `
  query UnitPointImages($unitId: ID!) {
    pointImageUrls(unitId: $unitId)
  }
`;
