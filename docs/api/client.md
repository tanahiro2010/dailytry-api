# DailyTryClient

DAILY TRY のクライアントです。ログインしてから使います。

```ts
import { DailyTryClient } from "dailytry-api";

const { client } = await DailyTryClient.login(id, password);
```

日付の引数と戻り値は、すべて ISO 8601 形式の文字列です。日付は `YYYY-MM-DD`、日時は `2026-12-13T10:00:00+09:00` のような形です。

## 作成

### DailyTryClient.login()

```ts
static login(id: string, password: string, options?: DailyTryClientOptions): Promise<LoginResult>
```

ID とパスワードでログインします。

- 戻り値の `client` はログイン済みのクライアントです。
- 戻り値の `initial` が `true` のときは初期パスワードのままです。[初期パスワードの変更](../guide/authentication#初期パスワードの変更) を参照してください。
- ログインに失敗すると `DailyTryAuthError` を投げます。

### new DailyTryClient()

```ts
new DailyTryClient(token: string, options?: DailyTryClientOptions)
```

保存しておいたトークンからクライアントを作ります。トークンが JWT として読めないときは `DailyTryAuthError` を投げます。

### DailyTryClientOptions

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `baseUrl` | `string` | バックエンドの URL。省略時は `https://backend.dailytry.trygroup.co.jp` |

## プロパティ

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `token` | `string` | セッショントークン（JWT） |
| `session` | `SessionClaims` | トークンに含まれる情報 |
| `studentId` | `string` | 生徒 ID |
| `isExpired` | `boolean` | トークンの有効期限が過ぎているか |

## セッション

### logout()

```ts
logout(): Promise<void>
```

ログアウトします。

### updatePassword()

```ts
updatePassword(oldPassword: string, password: string): Promise<void>
```

パスワードを変更します。成功すると、クライアントは新しいトークンに切り替わります。

## 生徒情報

### getStudent()

```ts
getStudent(): Promise<Student | null>
```

名前、学年、学校などの生徒情報を返します。

### getDashboard()

```ts
getDashboard(): Promise<StudentDashboardResult>
```

ホーム画面に出る情報を返します。

- 継続中の目標（`studentGoals`）とゴール（`studentObjectives`）
- 達成した目標・ゴールの数
- 合計学習時間と完了したやることの数
- 次回の授業（`studentNextStudentTeachingSchedule`）

### getNotifications()

```ts
getNotifications(): Promise<{ lastViewedAt: string | null; notifications: Notification[] }>
```

お知らせの一覧と、最後にお知らせを見た日時を返します。

### markNotificationsAsRead()

```ts
markNotificationsAsRead(): Promise<string | null>
```

お知らせをすべて既読にします。新しい「最後に見た日時」を返します。

## やること

### getTodoDates()

```ts
getTodoDates(startDate?: string): Promise<{
  oldestRegistrationDate: string | null;
  todoRegistrationDates: TodoRegistrationDate[];
}>
```

やることが登録された日付の一覧を、種別ごとの件数と一緒に返します。`startDate`（`YYYY-MM-DD`）を指定すると、その日以降に絞ります。

### getTodosByDate()

```ts
getTodosByDate(date: string, subject?: SearchSubjectEnum): Promise<TodoWithTeaching[]>
```

指定した日に登録されたやることを返します。授業で出されたやることには、授業の情報（`studentTeaching`）が付きます。

### getTodosByDeadline()

```ts
getTodosByDeadline(options?: TodosByDeadlineOptions): Promise<{
  incompleteTodoList: Connection<Todo>;
  completedTodoList: Connection<Todo>;
}>
```

やることを期限順に、未完了と完了に分けて返します。

| オプション | 型 | 説明 |
| --- | --- | --- |
| `subject` | `SearchSubjectEnum` | 教科で絞る |
| `understandingLevel` | `StudentTodoUnderstandingLevelEnum` | 理解度で絞る |
| `incompleteFirst` | `number` | 未完了の取得件数。省略時は 20 |
| `incompleteAfter` | `string` | 未完了の続きを取るカーソル |
| `completedFirst` | `number` | 完了の取得件数。省略時は 20 |
| `completedAfter` | `string` | 完了の続きを取るカーソル |

続きを取るときは、前回の `pageInfo.endCursor` を `incompleteAfter` などに渡します。

```ts
let after: string | undefined;
do {
  const { incompleteTodoList } = await client.getTodosByDeadline({ incompleteFirst: 50, incompleteAfter: after });
  // incompleteTodoList.nodes を処理する
  after = incompleteTodoList.pageInfo.hasNextPage ? incompleteTodoList.pageInfo.endCursor ?? undefined : undefined;
} while (after);
```

### createTodo()

```ts
createTodo(input: {
  title: string;
  subject: SearchSubjectEnum;
  expiredOn: string;
  memoFreetext?: string | null;
}): Promise<Todo>
```

自由入力のやることを作ります。

### updateTodo()

```ts
updateTodo(input: {
  id: string;
  onlyUnderstandingLevel: boolean;
  title?: string | null;
  subject?: SearchSubjectEnum | null;
  expiredOn?: string | null;
  memoQuestion?: string | null;
  memoFreetext?: string | null;
  understandingLevel?: StudentTodoUnderstandingLevelEnum | null;
}): Promise<Todo>
```

やることを更新します。`onlyUnderstandingLevel` を `true` にすると、理解度だけを更新します。

### setTodoUnderstandingLevel()

```ts
setTodoUnderstandingLevel(id: string, understandingLevel: StudentTodoUnderstandingLevelEnum): Promise<Todo>
```

理解度だけを更新します。`updateTodo({ id, understandingLevel, onlyUnderstandingLevel: true })` と同じです。

### deleteTodo()

```ts
deleteTodo(id: string): Promise<Todo>
```

やることを削除します。削除したやることを返します。

## 学習時間

### getStudyTime()

```ts
getStudyTime(): Promise<{ total: number; monthly: StudyTimeTerm[] }>
```

合計学習時間と、月ごとの内訳（授業と自習）を返します。

### getStudyTimeSummaries()

```ts
getStudyTimeSummaries(semiAnnual?: boolean): Promise<StudyTimeTerm[]>
```

年ごとの学習時間を返します。`semiAnnual` を `true` にすると半年ごとになります。

::: info
学習時間の単位（分か秒か）は確認できていません。
:::

## 授業レポート

### getTeachings()

```ts
getTeachings(year: number, month: number): Promise<ReleasedTeaching[]>
```

指定した月に公開された授業レポートを返します。`month` は 1〜12 です。

### getLatestTeachings()

```ts
getLatestTeachings(): Promise<LatestReleasedTeaching[]>
```

最近公開された授業レポートを、授業のスコア付きで返します。

## 任意の GraphQL

### request()

```ts
request<TData = any, TVariables extends Variables = Variables>(
  document: string,
  variables?: TVariables,
  endpoint?: "graphql" | "student_query",
): Promise<TData>
```

任意の GraphQL を送り、`data` を返します。[任意の GraphQL を送る](../guide/custom-queries) を参照してください。
