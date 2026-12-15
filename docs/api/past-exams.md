# 過去問・印刷

## client.pastExams

高校入試・共通テスト・大学個別試験の過去問です。Web サイトと同じく、学校 → 年度 → 試験名や学部・科目 → 問題、と順に絞り込みます。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `schools(schoolType?, { isCommonTest? })` | `PastExamSchool[]` | 過去問がある学校 |
| `years(schoolId)` | `number[]` | 過去問がある年度 |
| `examNamesAndSubjects(schoolId, examYear)` | `PastExamNameAndSubject[]` | 高校の試験名と教科 |
| `faculties(schoolId)` | `PastExamFaculties[]` | 大学の学部（年度ごと） |
| `universityExamCategories(schoolId, examYear, faculty)` | `UniversityExamCategory[]` | 大学の入試方式と科目 |
| `commonTestCourses(schoolId, examYear?)` | `CommonTestCourseEnum[]` | 共通テストの科目 |
| `search(options)` | `PastExamSearchResult` | 過去問。理解度と、やることに登録済みかも付きます |
| `explanations(options)` | `PastExamExplanations` | 過去問と解説画像 |
| `get(pastExamIds)` | `PastExam[]` | 過去問の詳細 |
| `recent()` | `RecentPastExam[]` | 最近見た過去問 |

`search()` では、学校を学校コードで指定します。高校は `codeEisyun`、大学は `codeObunsha` です（どちらも `schools()` の結果に入っています）。

```ts
const schools = await client.pastExams.schools("HIGH_SCHOOL");
const school = schools.find((s) => s.name.includes("日比谷"))!;
const [year] = await client.pastExams.years(school.id);

const { nodes } = await client.pastExams.search({
  codeEisyun: school.codeEisyun!,
  examYear: year,
  subject: "MATHEMATICS",
});
```

共通テストそのものの過去問は、`schools("UNIVERSITY", { isCommonTest: true })`（都道府県の共通問題は `"HIGH_SCHOOL"`）で取れる学校を使います。

## client.print

教室のプリンターで問題を印刷し、やることに追加します。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `office(printCode)` | `PrintOffice \| null` | 印刷コードの教室 |
| `location(id)` | `{ isClass }` | 印刷場所が教室かどうか |
| `submit(request)` | `PrintResult` | 印刷する。PDF が作られたときは `pdfUrl` が入ります |

`submit()` の入力:

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `printCode` | `string` | 教室のプリンターの印刷コード |
| `isClass` | `boolean` | 教室のプリンターか |
| `questionIds` / `pastExamIds` | `string[]` | 印刷する問題・過去問 |
| `todoType` | `StudentTodoTypeEnum` | 追加するやることの種類 |
| `expiredOn` | `string` | やることの期限（`YYYY-MM-DD`） |
| `includeExplanation` | `boolean` | 解説も印刷するか |

::: warning
印刷は実際に紙が出ます。試すときは注意してください。
:::
