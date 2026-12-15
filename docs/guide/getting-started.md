# はじめに

## インストール

::: code-group

```sh [bun]
bun add dailytry-api
```

```sh [npm]
npm install dailytry-api
```

```sh [pnpm]
pnpm add dailytry-api
```

:::

ESM のみで配布しています。`fetch` を使うので、Node.js 18 以降、Bun、Deno で動きます。

## ログインしてデータを取る

DAILY TRY のログイン画面で使う ID とパスワードを渡します。

```ts
import { DailyTryClient } from "dailytry-api";

const { client } = await DailyTryClient.login(process.env.DAILYTRY_ID!, process.env.DAILYTRY_PASSWORD!);

const student = await client.student.get();
console.log(student?.fullName, student?.gradeName);
```

ID とパスワードはコードに直接書かず、環境変数などから読み込んでください。Bun は `.env` を自動で読み込みます。

```sh [.env]
DAILYTRY_ID=1234567890
DAILYTRY_PASSWORD=your-password
```

メソッドは機能ごとにまとまっています（`client.schedules`、`client.todos`、`client.exams` など）。一覧は [DailyTryClient](../api/client#機能の一覧) にあります。

## 今月の授業予定を見る

```ts
const schedules = await client.schedules.list(2026, 12);

for (const { leapTeachingSchedule: lesson } of schedules) {
  console.log(lesson.teachingStartedAt, lesson.teacherName, lesson.zoomMeetingJoinUrl ?? "");
}
```

## やることを取得する

```ts
const { incompleteTodoList } = await client.todos.listByDeadline({ incompleteFirst: 50 });

for (const todo of incompleteTodoList.nodes) {
  if (!todo) continue;
  console.log(`${todo.expiredOn} ${todo.subject} ${todo.title}`);
}
```

## やることを追加する

```ts
const todo = await client.todos.create({
  title: "英単語 50 個",
  subject: "ENGLISH",
  expiredOn: "2026-12-20",
  memoFreetext: "p.30-35",
});

// 終わったら理解度をつける
await client.todos.setUnderstandingLevel(todo.id, "UNDERSTAND");
```

## テストの結果を記録する

```ts
const { gradeCode } = await client.exams.current();
const { exams, subjectCategories } = await client.exams.list(gradeCode!);

const math = subjectCategories.find((c) => c.name === "数学")!;
await client.exams.createResult(exams[0]!.id, { subjectCategoryId: math.id, score: 82, maxScore: 100 });
```

## 次に読むもの

- [認証とセッション](./authentication): トークンの保存と再利用、初期パスワードの変更
- [DailyTryClient](../api/client): 使える機能の一覧
- [AI](../api/ai): 問題のヒントや、写真の問題の解説
