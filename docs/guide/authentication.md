# 認証とセッション

## ログイン

`DailyTryClient.login()` は、ログイン済みのクライアントと `initial` フラグを返します。

```ts
const { client, initial } = await DailyTryClient.login(id, password);
```

ID かパスワードが間違っているときは `DailyTryAuthError` が投げられます。サーバーはどちらが間違っているかを返さないため、区別できません。

## 初期パスワードの変更

`initial` が `true` のときは、まだ初期パスワードのままです。Web サイトではログイン直後にパスワード変更画面へ移るので、同じように変更してください。

```ts
const { client, initial } = await DailyTryClient.login(id, password);

if (initial) {
  await client.updatePassword(password, "new-password");
}
```

`updatePassword()` が成功すると、サーバーが新しいトークンを返します。クライアントは自動でそのトークンに切り替えます。

## トークンを保存して再利用する

ログインで受け取るトークンは JWT です。`client.token` を保存しておけば、次回はログインせずにクライアントを作れます。

```ts
// 保存
await Bun.write("session.txt", client.token);

// 復元
const token = await Bun.file("session.txt").text();
const client = new DailyTryClient(token);

if (client.isExpired) {
  // 期限切れなら再ログインする
}
```

::: danger トークンの扱い
トークンを持っていれば、パスワードなしでそのアカウントを操作できます。公開リポジトリにコミットしたり、他人と共有したりしないでください。
:::

## セッションの情報

`client.session` で、トークンに含まれる情報を読めます。署名は検証していません。

| プロパティ | 内容 |
| --- | --- |
| `client.studentId` | 生徒 ID（トークンの `sub`）。多くのメソッドが内部で使います |
| `client.session.name` | 名前 |
| `client.session.roles` | ロール。生徒なら `"student"` を含みます |
| `client.session.exp` | 有効期限（Unix 時間、秒） |
| `client.isExpired` | 有効期限が過ぎているか |

`DailyTryClient.login()` は、ロールに `"student"` が含まれないアカウントでは `DailyTryAuthError` を投げます。

## ログアウト

```ts
await client.logout();
```
