# エラー処理

このライブラリが投げるエラーは、すべて `DailyTryError` を継承しています。種類ごとに `instanceof` で見分けられます。

```ts
import {
  DailyTryAuthError,
  DailyTryError,
  DailyTryMaintenanceError,
  DailyTryMutationError,
} from "dailytry-api";

try {
  await client.deleteTodo(todoId);
} catch (error) {
  if (error instanceof DailyTryAuthError) {
    // トークンが無効か期限切れ。再ログインする
  } else if (error instanceof DailyTryMaintenanceError) {
    // メンテナンス中。時間をおいて再試行する
  } else if (error instanceof DailyTryMutationError) {
    // 操作が拒否された。error.errors に理由が入っている
    console.error(error.errors);
  } else if (error instanceof DailyTryError) {
    // そのほかの DAILY TRY 由来のエラー
  } else {
    throw error;
  }
}
```

## どのエラーがいつ投げられるか

| クラス | 投げられる場面 |
| --- | --- |
| `DailyTryAuthError` | ログインの失敗。トークンが JWT として読めない。サーバーが `REQUIRE_AUTHENTICATION` を返した |
| `DailyTryMaintenanceError` | サーバーが `SERVICE_UNAVAILABLE`（メンテナンス中）を返した |
| `DailyTryGraphQLError` | 上記以外の GraphQL の `errors` が返った。クエリの書き間違いなど |
| `DailyTryMutationError` | Mutation の payload の `errors` に値が入っていた |
| `DailyTryHttpError` | 通信に失敗した。JSON 以外の応答が返った |

各クラスのプロパティは [エラークラス](../api/errors) を参照してください。
