# AI

## client.ai

AI ヒントと AI 解説です。どのメソッドも、バックエンドで AI の処理を始めてから結果ができるまで待つので、返ってくるまで 1〜2 分かかることがあります。

::: warning 実アカウントで確認していません
この機能は `student_query` エンドポイントを使います。このエンドポイントのスキーマはログインしないと取得できないため、クエリは Web サイトの JavaScript から写したもので、スキーマでの検証もしていません。型も手で書いています。動かないときは [Issue](https://github.com/tanahiro2010/dailytry-api/issues) で教えてください。
:::

### DAILY TRY の問題について聞く

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `questionHint(questionId, options?)` | `QuestionHint \| null` | 解き方のヒント。解答教科書がない問題では `null` |
| `askAboutQuestion(questionId, message?, options?)` | `AiAnswer` | 追加の質問。`message` の省略時は「さらに解説して」 |
| `resetQuestionCount(questionId, options?)` | `void` | 追加質問の回数をリセットする（Web サイトは問題を開いたときにリセットしています） |
| `unitPointImages(unitId)` | `string[]` | 単元のポイント解説の画像 |

追加質問は 1 問につき 3 回までです。上限に達すると、`code` が `"limit"` の `DailyTryAiError` を投げます。

```ts
const hint = await client.ai.questionHint(questionId);
console.log(hint?.hintText);

const { answer } = await client.ai.askAboutQuestion(questionId, "2 行目の式変形がわかりません");
```

### 写真の問題を解説してもらう

手元の教材やプリントの写真を送ると、AI が解き方と解説を返します。

| メソッド | 戻り値 | 内容 |
| --- | --- | --- |
| `analyzeMaterial(image, options?)` | `{ session, material }` | 写真をアップロードして解説を待つ |
| `getMaterial(requestId)` | `ExternalMaterial \| null` | 解説の現在の状態 |
| `askAboutMaterial(material, message?, options?)` | `{ answer }` | 追加の質問（英語・数学・社会・理科・国語のみ） |
| `addMaterialTodo(material, understandingLevel, options?)` | `string` | やることとして保存する。やることの ID を返す |
| `similarQuestionsForMaterial(materialId, gradeCode, options?)` | `SimilarQuestionsForMaterial` | 似た DAILY TRY の問題 |
| `finishMaterialSession(sessionUuid)` | `void` | セッションを終える |

```ts
const image = await Bun.file("problem.jpg").arrayBuffer();
const { session, material } = await client.ai.analyzeMaterial(image);

console.log(material.hintText);   // 解き方のポイント
console.log(material.answerText); // 解説

const { answer } = await client.ai.askAboutMaterial(material, "別の解き方はありますか？");
await client.ai.addMaterialTodo(material, "UNDERSTAND");
await client.ai.finishMaterialSession(session.sessionUuid);
```

`image` には `Blob`・`ArrayBuffer`・`Uint8Array` を渡せます。形式は `contentType` で指定し、省略時は `image/jpeg` です（Web サイトも JPEG で送っています）。

### 待ち時間の調整

結果を確認する間隔と、あきらめるまでの時間は Web サイトに合わせてあります。

| メソッド | 間隔 | 待つ時間 |
| --- | --- | --- |
| `questionHint()` | 3 秒 | 60 秒 |
| それ以外 | 2 秒 | 120 秒 |

`{ intervalMs, timeoutMs }` で変えられます。時間内に終わらないと、`code` が `"timeout"` の `DailyTryAiError` を投げます。
