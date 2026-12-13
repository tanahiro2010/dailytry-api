# dailytry-api

[DAILY TRY 生徒用サイト](https://student.dailytry.trygroup.co.jp/) の API ラッパーです。
バックエンドは `https://backend.dailytry.trygroup.co.jp` の GraphQL API で、ログイン時に返る JWT を Bearer トークンとして送ります。

ドキュメント: https://tanahiro2010.github.io/dailytry-api/

## 使い方

```ts
import { DailyTryClient } from "dailytry-api";

const { client, initial } = await DailyTryClient.login(process.env.DAILYTRY_ID!, process.env.DAILYTRY_PASSWORD!);
if (initial) {
  // 初期パスワードのままの場合は変更が必要
  await client.updatePassword(process.env.DAILYTRY_PASSWORD!, "new-password");
}

const student = await client.getStudent();
const todos = await client.getTodosByDeadline({ incompleteFirst: 50 });
```

トークンを保存しておけば、ログインし直さずにセッションを復元できます。

```ts
const client = new DailyTryClient(savedToken);
if (client.isExpired) {
  // 再ログインする
}
```

### メソッド一覧

| メソッド | 内容 |
| --- | --- |
| `DailyTryClient.login(id, password)` | ログイン |
| `logout()` | ログアウト |
| `updatePassword(oldPassword, password)` | パスワード変更（新しいトークンに切り替える） |
| `getStudent()` | 生徒情報 |
| `getDashboard()` | 目標・ゴール・合計学習時間・次回の授業 |
| `getNotifications()` / `markNotificationsAsRead()` | お知らせ |
| `getTodoDates(startDate?)` | やることがある日付と種別ごとの件数 |
| `getTodosByDate(date, subject?)` | 指定日に登録されたやること |
| `getTodosByDeadline(options)` | 期限順のやること（未完了・完了、ページング付き） |
| `createTodo(input)` / `updateTodo(input)` / `deleteTodo(id)` | やることの作成・更新・削除 |
| `setTodoUnderstandingLevel(id, level)` | 理解度だけを更新 |
| `getStudyTime()` / `getStudyTimeSummaries(semiAnnual?)` | 学習時間 |
| `getTeachings(year, month)` / `getLatestTeachings()` | 公開済みの授業レポート |

### 任意の GraphQL を送る

専用メソッドがない操作は `request()` で送れます。引数の型は `src/api/generated/schema.ts` に、スキーマ全体は `schema/schema.json` にあります。

```ts
const data = await client.request<{ searchGrades: Array<{ gradeCode: string; gradeName: string }> }>(`
  query { searchGrades { gradeCode gradeName } }
`);
```

問題ページで使われる `student_query` エンドポイントへは、第3引数で切り替えます。

```ts
await client.request(document, variables, "student_query");
```

### エラー

| クラス | 発生する場面 |
| --- | --- |
| `DailyTryAuthError` | ログイン失敗、トークンが無効・期限切れ |
| `DailyTryMaintenanceError` | メンテナンス中 |
| `DailyTryGraphQLError` | GraphQL の `errors` が返ったとき |
| `DailyTryMutationError` | mutation の payload に `errors` が入っていたとき |
| `DailyTryHttpError` | 通信エラー、JSON 以外の応答 |

すべて `DailyTryError` を継承しています。

## 開発

```bash
bun install
bun test        # クエリをスキーマで検証し、クライアントをモックでテストする
bun check       # 型チェック
bun run generate  # スキーマを取り直して schema/schema.json と src/api/generated/schema.ts を更新する
```
