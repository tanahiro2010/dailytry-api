# 任意の GraphQL を送る

生徒が Web サイトで使う操作は、ほぼすべて専用メソッドになっています。GraphQL を書く必要があるのは、それ以外の操作を呼びたいときや、専用メソッドが取らないフィールドがほしいときだけです。

## request()

```ts
const data = await client.request<{ searchGrades: Array<{ gradeCode: string; gradeName: string }> }>(`
  query {
    searchGrades {
      gradeCode
      gradeName
    }
  }
`);
```

第 1 型引数で戻り値の型を、第 2 型引数で変数の型を指定できます。

```ts
import type { SearchSubjectEnum } from "dailytry-api";

type Data = {
  searchUnits: {
    units: Array<{ id: string; largeUnit: string; middleUnit: string | null; smallUnit: string | null }>;
  } | null;
};
type Vars = { gradeCode: string; subject: SearchSubjectEnum };

const data = await client.request<Data, Vars>(
  `query ($gradeCode: String, $subject: SearchSubjectEnum!) {
    searchUnits(gradeCode: $gradeCode, subject: $subject) {
      units { id largeUnit middleUnit smallUnit }
    }
  }`,
  { gradeCode: student.gradeCode, subject: "MATHEMATICS" },
);
```

`gradeCode` には `client.student.get()` で取れる値などを渡します。

## スキーマを調べる

- **引数の型**: enum と input の型は `dailytry-api` からそのまま import できます（`SearchSubjectEnum`、`StudentUpdateStudentTodoInput` など）。日本語の説明も JSDoc として付いています。
- **スキーマ全体**: リポジトリの [`schema/schema.json`](https://github.com/tanahiro2010/dailytry-api/blob/main/schema/schema.json) にイントロスペクションの結果があります。
- GraphQL のイントロスペクションはログインなしで実行できるので、[GraphiQL](https://github.com/graphql/graphiql) などのツールで `https://backend.dailytry.trygroup.co.jp/graphql` を開くこともできます。

## student_query エンドポイント

バックエンドには GraphQL のエンドポイントが 2 つあります。Web サイトは、ほとんどの操作で `graphql` を使い、問題ページの AI 機能では `student_query` を使います。`student_query` には `graphql` にない操作（`studentRequestLmsHint` など）があり、スキーマはログインしないと取得できません。`student_query` に送るときは、第 3 引数で指定します。

```ts
await client.request(document, variables, "student_query");
```

## Mutation のエラー

DAILY TRY の Mutation は、失敗しても GraphQL の `errors` を返さず、payload の中の `errors` フィールドで失敗を伝えます。`request()` はこのフィールドを確認しません。必ず `errors` を選択して、自分で確認してください。

```ts
import { DailyTryMutationError } from "dailytry-api";

const data = await client.request(
  `mutation ($input: QuestionBookmarksInput!) {
    questionBookmarks(input: $input) {
      errors { name type message }
    }
  }`,
  { input: { bookmarkOn: [questionId] } },
);

if (data.questionBookmarks.errors.length > 0) {
  throw new DailyTryMutationError(data.questionBookmarks.errors);
}
```

専用メソッドは、この確認を内部で行っています。
