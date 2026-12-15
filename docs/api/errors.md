# エラークラス

すべて `DailyTryError`（`Error` のサブクラス）を継承しています。使い方は [エラー処理](../guide/errors) を参照してください。

## DailyTryError

このライブラリが投げるエラーの基底クラスです。

## DailyTryAuthError

ログインに失敗したとき、またはトークンが無効なときに投げられます。

## DailyTryMaintenanceError

DAILY TRY がメンテナンス中のときに投げられます。

## DailyTryAiError

AI の処理が失敗したとき、拒否されたとき、時間内に終わらなかったときに投げられます。

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `code` | `string \| null` | サーバーのエラーコード。待ちきれなかったときは `"timeout"`、追加質問の上限に達したときは `"limit"` |

## DailyTryHttpError

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `status` | `number` | HTTP ステータス。通信自体に失敗したときは `0` |

元の例外は `cause` に入っています。

## DailyTryGraphQLError

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `errors` | `GraphQLErrorEntry[]` | サーバーが返した GraphQL の `errors` |

```ts
type GraphQLErrorEntry = {
  message: string;
  path?: Array<string | number>;
  extensions?: { code?: string; [key: string]: unknown };
};
```

## DailyTryMutationError

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `errors` | `MutationErrorEntry[]` | Mutation の payload に入っていた `errors` |

```ts
type MutationErrorEntry = {
  name: string;
  type: string;
  message: string;
};
```
