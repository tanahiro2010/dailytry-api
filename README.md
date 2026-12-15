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

const student = await client.student.get();
const schedules = await client.schedules.list(2026, 12);
const todos = await client.todos.listByDeadline({ incompleteFirst: 50 });
```

トークンを保存しておけば、ログインし直さずにセッションを復元できます。

```ts
const client = new DailyTryClient(savedToken);
if (client.isExpired) {
  // 再ログインする
}
```

### 機能一覧

メソッドは機能ごとにまとまっています。詳しくは[ドキュメント](https://tanahiro2010.github.io/dailytry-api/api/client)を見てください。

| プロパティ | 内容 |
| --- | --- |
| `client.student` | 生徒情報・ホーム画面・アンケート |
| `client.notifications` | お知らせ |
| `client.schedules` | 授業予定（カレンダー） |
| `client.teachings` | 授業レポート・自習レポート・AI 要約 |
| `client.todos` | やること |
| `client.goals` / `client.objectives` | ゴール・目標 |
| `client.exams` | テストの日程と結果 |
| `client.stats` | 学習時間・完了したやることの数 |
| `client.textbooks` | 本棚の教材 |
| `client.questions` | 問題検索 |
| `client.bookmarks` | ブックマーク |
| `client.pastExams` | 過去問 |
| `client.print` | 教室のプリンターで印刷 |
| `client.ai` | AI ヒント・写真の問題の AI 解説 |

0.1 からの移行は[こちら](https://tanahiro2010.github.io/dailytry-api/guide/migration-0.2)。

### 任意の GraphQL を送る

専用メソッドがない操作は `request()` で送れます。引数の型は `dailytry-api` から import できます（`src/api/generated/schema.ts`）。スキーマ全体は `schema/schema.json` にあります。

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
| `DailyTryAiError` | AI の処理の失敗・時間切れ・追加質問の上限 |
| `DailyTryHttpError` | 通信エラー、JSON 以外の応答 |

すべて `DailyTryError` を継承しています。

## 開発

```bash
bun install
bun test        # クエリをスキーマで検証し、クライアントをモックでテストする
bun check       # 型チェック
bun run generate  # スキーマを取り直し、src/api/generated/ の型を作り直す
```
