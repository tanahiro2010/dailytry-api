# やること

## client.todos

### 取得

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `listByDeadline(options?)` | `{ incompleteTodoList, completedTodoList }` | 期限順。未完了と完了に分けて、ページング付き |
| `listByDate(date, subject?)` | `TodoWithTeaching[]` | 指定した日（`YYYY-MM-DD`）に登録されたやること |
| `dates(startDate?)` | `TodoDates` | やることがある日付と、種類ごとの件数 |
| `get(id)` | `TodoDetail \| null` | やることの詳細。問題や過去問の情報付き |
| `answerImages(id)` | `TodoAnswerImages \| null` | やることの問題の解答画像 |

`listByDeadline()` のオプション:

| オプション | 型 | 説明 |
| --- | --- | --- |
| `subject` | `SearchSubjectEnum` | 教科で絞る |
| `understandingLevel` | `StudentTodoUnderstandingLevelEnum` | 理解度で絞る |
| `incompleteFirst` / `completedFirst` | `number` | 取得件数。省略時は 20 |
| `incompleteAfter` / `completedAfter` | `string` | 続きを取るカーソル（前回の `pageInfo.endCursor`） |

```ts
let after: string | undefined;
do {
  const { incompleteTodoList } = await client.todos.listByDeadline({ incompleteFirst: 50, incompleteAfter: after });
  // incompleteTodoList.nodes を処理する
  after = incompleteTodoList.pageInfo.hasNextPage ? incompleteTodoList.pageInfo.endCursor ?? undefined : undefined;
} while (after);
```

### 作成・更新・削除

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `create({ title, subject, expiredOn, memoFreetext? })` | `Todo` | 自由入力のやることを作る |
| `addQuestions({ questionIds?, pastExamIds?, expiredOn?, memo? })` | `Todo[]` | 問題や過去問をやることに追加する |
| `update(input)` | `Todo` | 更新する。`onlyUnderstandingLevel: true` で理解度だけ |
| `setUnderstandingLevel(id, level)` | `Todo` | 理解度だけを更新する |
| `delete(id)` | `Todo` | 削除する |

```ts
const todo = await client.todos.create({
  title: "英単語 50 個",
  subject: "ENGLISH",
  expiredOn: "2026-12-20",
});
await client.todos.setUnderstandingLevel(todo.id, "PERFECT");
```

問題検索の結果をやることに追加する例:

```ts
const { nodes } = await client.questions.search({ unitId, hierarchy: 6, gradeCode: "8" });
await client.todos.addQuestions({
  questionIds: (nodes ?? []).flatMap((q) => (q ? [q.id] : [])).slice(0, 3),
  expiredOn: "2026-12-20",
});
```
