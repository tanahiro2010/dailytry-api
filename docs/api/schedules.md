# 授業予定・授業レポート

授業は `leapTeachingScheduleId` で識別します。

## client.schedules

カレンダー画面の授業予定です。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `list(year, month, statusDivisions?)` | `TeachingSchedule[]` | 指定した月の授業。`month` は 1〜12 |
| `next()` | `NextTeachingSchedule \| null` | 次回の授業 |

```ts
const schedules = await client.schedules.list(2026, 12);

for (const { leapTeachingSchedule: lesson, studentTeachingReport } of schedules) {
  console.log(lesson.teachingStartedAt, lesson.teacherName, studentTeachingReport?.title ?? "");
}
```

`TeachingSchedule` には次の情報が入っています。

- 開始・終了日時、先生の名前、授業の状態（`teachingScheduleStatusDivision`）
- Zoom の参加 URL・ミーティング ID・パスワード・録画
- 授業で取り組む目標
- 授業レポート・自習レポートを書き終えたか

`statusDivisions` を省略すると、Web サイトのカレンダーと同じ `CALENDAR_STATUS_DIVISIONS`（`"00"`〜`"05"`）を使います。各コードの意味は分かっていません。

## client.teachings

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `list(year, month)` | `ReleasedTeaching[]` | 指定した月に公開された授業 |
| `latest()` | `LatestReleasedTeaching[]` | 最近公開された授業（スコア付き） |
| `report(leapTeachingScheduleId)` | `TeachingReport \| null` | 授業レポート。内容・理解度・やる気・先生のコメント・メモ・授業中のやること |
| `selfStudyingReport(leapTeachingScheduleId)` | `SelfStudyingReport \| null` | 自習レポート。学習日数・1 日の平均学習時間・自習の宣言と振り返り・演習と宿題 |
| `aiAnalysis(leapTeachingScheduleId)` | `TeachingAiAnalysis \| null` | 授業の AI 要約。新しい形式のレポートの授業だけにあります |
| `registerObjective(leapTeachingScheduleId, objectiveId, options?)` | `TeachingObjectiveResult` | 目標が未設定の授業に目標を設定する |
| `changeObjective(leapTeachingScheduleId, objectiveId, options?)` | `TeachingObjectiveResult` | 授業の目標を変更する |

`registerObjective()` と `changeObjective()` は、目標の期限が切れているときなどに確認を求めます（戻り値の `objectiveExpired` や `requireMonthlyCheck`）。確認なしで登録するときは `{ force: true }` を渡します。

```ts
const report = await client.teachings.report(leapTeachingScheduleId);
console.log(report?.completedStudentTeachingReport?.comment);
```
