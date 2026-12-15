# テスト

## client.exams

テストは学年ごとに登録します。学年は `grades()` の `code` で指定します。

### テストの日程

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `grades()` | `ExamGrade[]` | テストを登録できる学年 |
| `current()` | `{ gradeCode, exams }` | 今の学年のテスト |
| `list(gradeCode)` | `{ exams, subjectCategories }` | 学年のテストと、結果を記録できる教科 |
| `create(gradeCode, exams)` | `Exam[]` | テストをまとめて登録する |
| `update(examId, gradeCode, exam)` | `Exam` | 更新する |
| `delete(examId)` | `Exam` | 削除する |

テストの入力:

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `kind` | `"REGULAR_EXAM" \| "MOCK_EXAM" \| "OTHER"` | 定期テスト・模擬テスト・その他 |
| `name` | `string` | テスト名 |
| `examinedYear` / `examinedMonth` | `number` | 実施する年と月 |
| `startedOn` / `endedOn` | `string` | 実施期間（`YYYY-MM-DD`） |

### テストの結果

結果は教科ごとに記録します。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `createResult(examId, result)` | `ExamResult` | 結果を記録する |
| `updateResult(resultId, result)` | `ExamResult` | 更新する |
| `deleteResult(resultId)` | `ExamResult` | 削除する |
| `copyResults(fromExamId, toExamId)` | `ExamResult[]` | あるテストの結果をすべて別のテストに複製する |
| `setOptionalSubjects(gradeCode, subjects)` | `ExamSubjectCategory[]` | 教科の中に自分の科目を追加・名前変更する |

結果の入力:

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `subjectCategoryId` | `string` | `list()` の `subjectCategories` の ID |
| `subjectId` / `studentOptionalSubjectId` | `string` | 科目（任意） |
| `score` / `maxScore` | `number` | 点数と満点 |
| `preparationReview` / `responseReview` / `carelessMistakeReview` | `number` | 振り返り（準備・手応え・ケアレスミス） |
| `satisfaction` | `number` | 満足度 |

```ts
const { gradeCode } = await client.exams.current();
const [exam] = await client.exams.create(gradeCode!, [
  { kind: "REGULAR_EXAM", name: "2学期期末テスト", startedOn: "2026-12-01", endedOn: "2026-12-04" },
]);

const { subjectCategories } = await client.exams.list(gradeCode!);
const math = subjectCategories.find((c) => c.name === "数学")!;
await client.exams.createResult(exam!.id, { subjectCategoryId: math.id, score: 82, maxScore: 100 });
```

::: info
振り返りと満足度の数値の範囲は確認できていません。
:::
