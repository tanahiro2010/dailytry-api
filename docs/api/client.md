# DailyTryClient

DAILY TRY のクライアントです。ログインしてから使います。メソッドは機能ごとにまとまっていて、`client.todos.list...()` のように呼びます。

```ts
import { DailyTryClient } from "dailytry-api";

const { client } = await DailyTryClient.login(id, password);
const schedules = await client.schedules.list(2026, 12);
```

日付の引数と戻り値は、すべて ISO 8601 形式の文字列です。日付は `YYYY-MM-DD`、日時は `2026-12-13T10:00:00+09:00` のような形です。

## 機能の一覧

| プロパティ | 内容 | ページ |
| --- | --- | --- |
| `client.student` | 生徒情報・ホーム画面・アンケート | [生徒・お知らせ・統計](./student) |
| `client.notifications` | お知らせ | [生徒・お知らせ・統計](./student) |
| `client.stats` | 学習時間・完了したやることの数 | [生徒・お知らせ・統計](./student) |
| `client.schedules` | 授業予定（カレンダー） | [授業予定・授業レポート](./schedules) |
| `client.teachings` | 授業レポート・自習レポート | [授業予定・授業レポート](./schedules) |
| `client.todos` | やること | [やること](./todos) |
| `client.goals` | ゴール | [ゴール・目標](./goals) |
| `client.objectives` | 目標 | [ゴール・目標](./goals) |
| `client.exams` | テストの日程と結果 | [テスト](./exams) |
| `client.textbooks` | 本棚の教材 | [教材・問題検索・ブックマーク](./library) |
| `client.questions` | 問題検索 | [教材・問題検索・ブックマーク](./library) |
| `client.bookmarks` | ブックマーク | [教材・問題検索・ブックマーク](./library) |
| `client.pastExams` | 過去問 | [過去問・印刷](./past-exams) |
| `client.print` | 教室のプリンターで印刷 | [過去問・印刷](./past-exams) |
| `client.ai` | AI ヒント・AI 解説 | [AI](./ai) |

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

### updatePassword()

```ts
updatePassword(oldPassword: string, password: string): Promise<void>
```

パスワードを変更します。成功すると、クライアントは新しいトークンに切り替わります。

## 任意の GraphQL

### request()

```ts
request<TData = any, TVariables extends Variables = Variables>(
  document: string,
  variables?: TVariables,
  endpoint?: "graphql" | "student_query",
): Promise<TData>
```

任意の GraphQL を送り、`data` を返します。専用メソッドがない操作に使います。[任意の GraphQL を送る](../guide/custom-queries) を参照してください。

## 戻り値の型

各メソッドの戻り値の型は、`Todo` や `TeachingSchedule` のような名前で `dailytry-api` から import できます。型はクエリとスキーマから自動生成しているので、フィールドの有無や `null` になるかどうかは実際の API と一致しています。エディタの補完で中身を確認できます。

```ts
import type { TeachingSchedule, Todo } from "dailytry-api";
```
