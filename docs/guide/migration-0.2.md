# 0.2 への移行

0.2 では、メソッドを機能ごとにまとめました。0.1 のメソッドは次のように置き換えてください。

| 0.1 | 0.2 |
| --- | --- |
| `client.getStudent()` | `client.student.get()` |
| `client.getDashboard()` | `client.student.dashboard()` |
| `client.getNotifications()` | `client.notifications.list()` |
| `client.markNotificationsAsRead()` | `client.notifications.markAsRead()` |
| `client.getTodoDates(startDate)` | `client.todos.dates(startDate)` |
| `client.getTodosByDate(date, subject)` | `client.todos.listByDate(date, subject)` |
| `client.getTodosByDeadline(options)` | `client.todos.listByDeadline(options)` |
| `client.createTodo(input)` | `client.todos.create(input)` |
| `client.updateTodo(input)` | `client.todos.update(input)` |
| `client.setTodoUnderstandingLevel(id, level)` | `client.todos.setUnderstandingLevel(id, level)` |
| `client.deleteTodo(id)` | `client.todos.delete(id)` |
| `client.getStudyTime()` | `client.stats.studyTime()` |
| `client.getStudyTimeSummaries(semiAnnual)` | `client.stats.studyTimeSummaries(semiAnnual)` |
| `client.getTeachings(year, month)` | `client.teachings.list(year, month)` |
| `client.getLatestTeachings()` | `client.teachings.latest()` |

`DailyTryClient.login()`、`new DailyTryClient(token)`、`logout()`、`updatePassword()`、`request()` は変わっていません。

## 型

戻り値の型はクエリから自動生成するようにしたため、いくつかの型が変わりました。

- `TodosByDeadlineOptions` などのオプションの型は、同じ名前で export しています。
- `StudentResult` のような、GraphQL の応答全体を表す型は export しなくなりました。
- 応答の型は実際の API に合わせて正確になったため、`null` になりうるフィールドが増えたり減ったりしています。型エラーが出た箇所は、エディタの補完で確認してください。
