# 型

ここに挙げる型は、すべて `dailytry-api` から import できます。

```ts
import type { Todo, Student, SearchSubjectEnum } from "dailytry-api";
```

ここにない enum と input の型（約 390 型）も、スキーマから生成して同じように export しています。エディタの補完で探せます。

## enum

### SearchSubjectEnum（教科）

| 値 | 意味 |
| --- | --- |
| `ENGLISH` | 英語 |
| `JAPANESE` | 国語 |
| `MATHEMATICS` | 数学 |
| `SCIENCE` | 理科 |
| `SOCIAL_STUDIES` | 社会 |
| `INFORMATION` | 情報 |
| `OTHER` | その他 |

### StudentTodoTypeEnum（やることの種類）

| 値 | 意味 |
| --- | --- |
| `NOW` | いま解く（授業） |
| `PRACTICE` | 今日（演習） |
| `HOMEWORK` | 宿題 |
| `SELF_STUDYING` | 自習 |
| `NON_CLASS` | 授業外 |

### StudentTodoStatusEnum（ステータス）

| 値 | 意味 |
| --- | --- |
| `INCOMPLETE` | 未完了 |
| `COMPLETED` | 完了 |

### StudentTodoUnderstandingLevelEnum（理解度）

| 値 | 意味 |
| --- | --- |
| `ALMOST` | もう一歩 |
| `UNDERSTAND` | わかってる |
| `PERFECT` | バッチリ |

## 生徒

### Student

```ts
type Student = {
  id: string;
  lastName: string;
  firstName: string;
  fullName: string;
  nameKana: string | null;
  gradeCode: string;
  gradeName: string;
  schoolCode: string | null;
  schoolName: string | null;
  serviceType: string | null;
  hasThisMonthNoReport: boolean;
  hasInProgressStudentProblem: boolean | null;
};
```

### SessionClaims

トークン（JWT）に含まれる情報です。

```ts
type SessionClaims = {
  sub: string;            // 生徒 ID
  name?: string | null;
  roles: string[];
  iat: number;            // 発行時刻（Unix 時間、秒）
  exp: number;            // 有効期限（Unix 時間、秒）
  initial?: boolean | null;
};
```

### Notification

```ts
type Notification = {
  datetime: string;
  title: string;
  body: string;
};
```

## やること

### Todo

```ts
type Todo = {
  id: string;
  title: string;
  subTitle: string | null;
  todoType: StudentTodoTypeEnum;
  subject: SearchSubjectEnum;
  status: StudentTodoStatusEnum;
  understandingLevel: StudentTodoUnderstandingLevelEnum | null;
  teacherName: string | null;
  expiredOn: string;        // 期限（YYYY-MM-DD）
  registeredAt: string;     // 登録日時
  completedAt: string | null;
  isFreetext: boolean;      // 自由入力のやることか
  memoFreetext: string | null;
  memoQuestion: string | null;
};
```

### TodoWithTeaching

`getTodosByDate()` が返す型です。`Todo` から `isFreetext`・`memoFreetext`・`memoQuestion` を除き、授業の情報を加えたものです。

```ts
type TodoWithTeaching = TodoSummary & {
  studentTeachingId: string | null;
  studentTeaching: {
    leapTeachingScheduleId: string;
    leapTeachingSchedule: TeachingSchedule;
  } | null;
};
```

### TodoRegistrationDate

```ts
type TodoRegistrationDate = {
  registrationDate: string;
  teacherNames: string[] | null;
  totalHomeworkCount: number;
  completedHomeworkCount: number;
  totalPracticeCount: number;
  completedPracticeCount: number;
  totalNowCount: number;
  completedNowCount: number;
  totalNonClassCount: number;
  completedNonClassCount: number;
  totalSelfStudyingCount: number;
  completedSelfStudyingCount: number;
};
```

### Connection / PageInfo

ページングできる一覧の型です。`nodes` の要素は `null` になることがあります。

```ts
type Connection<TNode> = {
  totalCount: number;
  nodes: Array<TNode | null>;
  pageInfo: PageInfo;
};

type PageInfo = {
  startCursor: string | null;
  endCursor: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};
```

## 学習時間

### StudyTimeTerm

```ts
type StudyTimeTerm = {
  termStartedOn: string;          // 期間の開始日
  teachingTotalTime: number;      // 授業の時間
  selfStudyingTotalTime: number;  // 自習の時間
};
```

## 授業

### TeachingSchedule

```ts
type TeachingSchedule = {
  teachingStartedAt: string;
  teachingEndedAt: string;
  teacherName: string;
};
```

### ReleasedTeaching

```ts
type ReleasedTeaching = {
  leapTeachingScheduleId: string;
  leapTeachingSchedule: TeachingSchedule;
  studentObjectiveLog: { id: string; contents: string };
  completedStudentTeachingReport: { id: string; title: string } | null;
};
```

### LatestReleasedTeaching

```ts
type LatestReleasedTeaching = ReleasedTeaching & {
  isReleased: boolean;
  studentTeachingScore: { score: number };
};
```
