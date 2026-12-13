# 仕組み

DAILY TRY に公開 API の仕様書はありません。このライブラリは、生徒用サイト（`https://student.dailytry.trygroup.co.jp/`）のフロントエンドが送っているリクエストを元に作っています。

## エンドポイント

| 用途 | URL |
| --- | --- |
| ログイン | `POST https://backend.dailytry.trygroup.co.jp/api/v1/student/login` |
| GraphQL | `POST https://backend.dailytry.trygroup.co.jp/graphql` |
| GraphQL（問題ページ用） | `POST https://backend.dailytry.trygroup.co.jp/student_query` |

## ログイン

ログイン API に ID とパスワードを JSON で送ると、JWT とフラグが返ります。

```http
POST /api/v1/student/login
Content-Type: application/json

{ "id": "1234567890", "password": "..." }
```

```json
{ "token": "eyJ...", "initial": false }
```

失敗したときは `400 {"status":400,"error":"Bad Request"}` が返ります。

## GraphQL

GraphQL のリクエストには `Authorization: Bearer <token>` を付けます。生徒向けのクエリの多くは `studentId` を引数に取ります。この値は JWT の `sub` で、`DailyTryClient` が自動で渡します。

## クエリの出どころ

`DailyTryClient` のメソッドが送るクエリは、Web サイトで実際に使われているものを元にしています。すべてのクエリは、テストでスキーマに照らして検証しています。

スキーマが変わったときは、次のコマンドで型を作り直します。テストが失敗すれば、使っているクエリが影響を受けています。

```sh
bun run generate
bun test
```
