# 教材・問題検索・ブックマーク

## client.textbooks

本棚の教材です。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `list({ gradeCode, subject, difficulty?, purposeTypeIds? })` | `Textbook[]` | 教材の一覧 |
| `purposeTypes()` | `TextbookPurposeType[]` | 教材の用途（絞り込み用） |
| `contents(textbookId)` | `TextbookContents \| null` | 教材と目次 |
| `page(textbookId, pageNumber?)` | `TextbookPage` | ページの画像と、そのページの章 |
| `answerImages(textbookId, pageNumber)` | `TextbookImage[]` | ページの解答画像 |
| `favorites()` | `Textbook[]` | お気に入り |
| `addFavorites(textbookIds)` / `removeFavorites(textbookIds)` | `void` | お気に入りに追加・解除 |
| `recent()` | `RecentTextbook[]` | 最近開いた教材と、最後に見たページ |

## client.questions

問題検索です。単元を選んで、その単元の問題を探します。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `grades()` | `SearchGrades` | 検索できる学年・学校種別と、その教科・科目 |
| `filters(subject)` | `QuestionFilters` | 出題形式・解答形式・用途（絞り込み用） |
| `units({ gradeCode?, schoolType?, subject, course? })` | `Unit[]` | 教科の単元 |
| `suggest({ ...同上, text })` | `Suggestions` | 入力に合う単元・学校・教材（検索ボックスの候補） |
| `history()` | `SearchHistoryEntry[]` | 検索履歴 |
| `search(options)` | `QuestionSearchResult` | 単元の問題。理解度と、やることに登録済みかも付きます |
| `similar(questionId, options?)` | `SimilarQuestions` | 似た問題 |
| `get(questionIds)` | `Question[]` | 問題の詳細 |
| `onPage(textbookId, pageNumber)` | `QuestionOnPage[]` | 教材のページにある問題 |
| `adjacent(questionId, "previous" \| "next")` | `AdjacentQuestion \| null` | 前後の問題 |
| `answerImages(questionId)` | `QuestionAnswerImages` | 問題の解答画像 |
| `recent()` | `RecentQuestion[]` | 最近見た問題 |

### 単元の階層

`search()` には、単元 ID と一緒にその単元の階層を渡します。

| 値 | 階層 |
| --- | --- |
| `4` | 大単元 |
| `5` | 中単元 |
| `6` | 小単元 |

`suggest()` の結果なら `hitHierarchy` を、`units()` の結果なら `unitHierarchy(unit)` を使います。

```ts
import { unitHierarchy } from "dailytry-api";

const units = await client.questions.units({ gradeCode: "8", subject: "MATHEMATICS" });
const unit = units.find((u) => u.smallUnit === "連立方程式の利用")!;

const { totalCount, nodes } = await client.questions.search({
  unitId: unit.id,
  hierarchy: unitHierarchy(unit),
  gradeCode: "8",
  difficulty: "STANDARD",
});
```

学年コードは `grades()` で確認できます。

## client.bookmarks

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `questions(options?)` | `BookmarkedQuestions` | ブックマークした問題（学年・教科・難易度で絞れます） |
| `pastExams(options?)` | `BookmarkedPastExams` | ブックマークした過去問 |
| `addQuestions(ids)` / `removeQuestions(ids)` | `void` | 問題のブックマークを追加・解除 |
| `addPastExams(ids)` / `removePastExams(ids)` | `void` | 過去問のブックマークを追加・解除 |
