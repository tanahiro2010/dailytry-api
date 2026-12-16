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

## クエリと型

各メソッドが送るクエリは、Web サイトで実際に使われているものを元にしています。クエリは `src/api/documents/` に機能ごとに置いてあります。

戻り値の型は、クエリとスキーマから `scripts/generate-operations.ts` で生成しています（`src/api/generated/operations.ts`）。生成の際にすべてのクエリをスキーマで検証するので、存在しないフィールドを書くと生成が失敗します。

例外は AI 機能です。AI 機能が使う `student_query` エンドポイントは、ログインしないとスキーマを取得できません。そのため、AI 機能のクエリ（`src/api/documents/student-query/`）は Web サイトの JavaScript から写したもので、型も手で書いています。

スキーマが変わったときは、次のコマンドで型を作り直します。生成やテストが失敗すれば、使っているクエリが影響を受けています。

```sh
bun run generate
bun test
```
