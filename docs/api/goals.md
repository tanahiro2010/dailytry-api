# ゴール・目標

DAILY TRY には、長期の「ゴール」と、授業で取り組む「目標」があります。どちらも期限は年と月で指定します（その月の末日が期限になります）。

## client.goals

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `list(status?)` | `{ goals, canCreate }` | ゴールの一覧。`"CONTINUED"`（継続中、省略時）か `"ACHIEVED"`（達成） |
| `get(id)` | `GoalDetail \| null` | ゴールの詳細と変更履歴 |
| `create({ contents, dueYear, dueMonth })` | `Goal` | 作る |
| `update(id, { contents, dueYear, dueMonth })` | `Goal` | 更新する |
| `achieve(id)` | `Goal` | 達成にする。元に戻せません |

```ts
await client.goals.create({ contents: "第一志望に合格する", dueYear: 2027, dueMonth: 3 });
```

## client.objectives

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `list(status?)` | `{ objectives, canCreate }` | 目標の一覧。`"CONTINUED"`（省略時）・`"ACHIEVED"`・`"DELETED"` |
| `get(id)` | `ObjectiveDetail \| null` | 目標の詳細、変更履歴、この目標に取り組んだ授業 |
| `create(input)` | `Objective` | 作る |
| `update(id, input)` | `Objective` | 更新する |
| `delete(id)` | `Objective` | 削除する |
| `recordProgress(id)` | `Objective` | 進捗を記録する（継続中のまま） |
| `achieve(id, badgeCode)` | `Objective` | バッジを選んで達成にする。元に戻せません |
| `badges()` | `Badge[]` | 達成時に選べるバッジ |
| `subjectCategories()` | `SubjectCategory[]` | 目標に設定できる教科 |

`create()` と `update()` の入力:

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `contents` | `string` | 内容 |
| `dueYear` / `dueMonth` | `number` | 期限の年と月 |
| `subjectCategoryIds` | `string[]` | `subjectCategories()` の ID |
| `teachingSpeed` | `"SLOW" \| "NORMAL" \| "FAST"` | 授業の速さの希望 |
| `difficultyLevel` | `"EASY" \| "NORMAL" \| "HARD"` | 授業の難しさの希望 |
| `homeworkLoad` | `"LIGHT" \| "NORMAL" \| "HEAVY"` | 宿題の量の希望 |

```ts
const [math] = await client.objectives.subjectCategories();
const objective = await client.objectives.create({
  contents: "二次関数の応用問題を解けるようにする",
  dueYear: 2027,
  dueMonth: 1,
  subjectCategoryIds: [math!.id],
  teachingSpeed: "NORMAL",
  difficultyLevel: "HARD",
  homeworkLoad: "NORMAL",
});

// 達成したらバッジを選ぶ
const [badge] = await client.objectives.badges();
await client.objectives.achieve(objective.id, badge!.code);
```
