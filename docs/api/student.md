# 生徒・お知らせ・統計

## client.student

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `get()` | `Student \| null` | 名前・学年・学校などの生徒情報 |
| `dashboard()` | `Dashboard` | ホーム画面の情報。継続中のゴールと目標、達成数、合計学習時間、完了したやることの数、次回の授業 |
| `survey()` | `Survey \| null` | 回答を求められているアンケート |

```ts
const student = await client.student.get();
console.log(student?.fullName, student?.gradeName, student?.schoolName);
```

## client.notifications

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `list()` | `{ lastViewedAt, notifications }` | お知らせの一覧と、最後に読んだ日時 |
| `markAsRead()` | `string \| null` | すべて既読にする。新しい「最後に読んだ日時」を返す |

```ts
const { lastViewedAt, notifications } = await client.notifications.list();
const unread = notifications.filter((n) => !lastViewedAt || n.datetime > lastViewedAt);
```

## client.stats

「がんばったこと」画面の数字です。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `studyTime()` | `{ total, monthly }` | 合計学習時間と月ごとの内訳（授業・自習） |
| `studyTimeSummaries(semiAnnual?)` | `StudyTimeTerm[]` | 年ごとの学習時間。`true` で半年ごと |
| `completedTodos()` | `{ total, totals, monthly }` | 完了したやることの数。合計、種類別の累計、月ごとの内訳（種類・教科・理解度） |
| `completedTodoSummaries(semiAnnual?)` | `CompletedTodoCountTerm[]` | 年ごとの完了数。`true` で半年ごと |

::: info
学習時間の単位（分か秒か）は確認できていません。
:::
