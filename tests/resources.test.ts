import { afterEach, describe, expect, mock, test } from "bun:test";
import { CALENDAR_STATUS_DIVISIONS, DailyTryClient, DailyTryMutationError } from "../src/index.ts";
import { makeToken, mockFetch } from "./helpers.ts";

afterEach(() => {
  mock.restore();
});

const client = () => new DailyTryClient(makeToken());

describe("schedules", () => {
  test("list asks for the calendar's status codes by default", async () => {
    const schedule = { leapTeachingScheduleId: "1" };
    const { requests } = mockFetch([
      { body: { data: { student: { studentTeachingSchedules: { allStudentTeachingSchedules: [schedule] } } } } },
    ]);

    expect(await client().schedules.list(2026, 12)).toEqual([schedule] as any);
    expect(requests[0]!.body.variables).toEqual({
      studentId: "12345",
      year: 2026,
      month: 12,
      statusDivisions: CALENDAR_STATUS_DIVISIONS,
    });
  });

  test("next returns null when no lesson is scheduled", async () => {
    mockFetch([{ body: { data: { studentNextStudentTeachingSchedule: null } } }]);
    expect(await client().schedules.next()).toBeNull();
  });
});

describe("goals", () => {
  test("create sends the due year and month", async () => {
    const goal = { id: "g1", contents: "英検2級", dueOn: "2027-03-31", achievedAt: null, isExpired: false };
    const { requests } = mockFetch([{ body: { data: { registerStudentGoal: { studentGoal: goal, errors: [] } } } }]);

    expect(await client().goals.create({ contents: "英検2級", dueYear: 2027, dueMonth: 3 })).toEqual(goal);
    expect(requests[0]!.body.variables.input).toEqual({ studentId: "12345", contents: "英検2級", dueOnY: 2027, dueOnM: 3 });
  });
});

describe("objectives", () => {
  test("achieve sends the badge and recordProgress does not", async () => {
    const payload = { recordProgressOnStudentObjective: { studentObjective: { id: "o1" }, errors: [] } };
    const { requests } = mockFetch([{ body: { data: payload } }, { body: { data: payload } }]);

    await client().objectives.achieve("o1", "badge-1");
    await client().objectives.recordProgress("o1");
    expect(requests[0]!.body.variables.input).toEqual({ studentId: "12345", id: "o1", badge: "badge-1" });
    expect(requests[1]!.body.variables.input).toEqual({ studentId: "12345", id: "o1", badge: null });
  });

  test("throws when the mutation returns no record", async () => {
    mockFetch([{ body: { data: { deleteStudentObjective: { studentObjective: null, errors: [] } } } }]);
    expect(client().objectives.delete("o1")).rejects.toBeInstanceOf(DailyTryMutationError);
  });
});

describe("notifications", () => {
  test("list returns nothing for a viewer that is not a student", async () => {
    mockFetch([{ body: { data: { viewer: { __typename: "Teacher" } } } }]);
    expect(await client().notifications.list()).toEqual({ lastViewedAt: null, notifications: [] });
  });
});

describe("todos", () => {
  test("addQuestions sends an empty memo when none is given", async () => {
    const { requests } = mockFetch([{ body: { data: { studentCreateStudentTodos: { studentTodos: [], errors: [] } } } }]);

    await client().todos.addQuestions({ questionIds: ["q1"], expiredOn: "2026-12-20" });
    expect(requests[0]!.body.variables.input).toEqual({ questionIds: ["q1"], expiredOn: "2026-12-20", memoQuestion: "" });
  });
});

describe("exams", () => {
  test("create maps the exam year and month", async () => {
    const { requests } = mockFetch([{ body: { data: { bulkRegisterStudentExams: { studentExams: [], errors: [] } } } }]);

    await client().exams.create("3", [{ kind: "REGULAR_EXAM", name: "2学期期末", examinedYear: 2026, examinedMonth: 12 }]);
    expect(requests[0]!.body.variables.input).toEqual({
      studentId: "12345",
      gradeCode: "3",
      studentExamAttributes: [{ kind: "REGULAR_EXAM", name: "2学期期末", examinedOnY: 2026, examinedOnM: 12 }],
    });
  });

  test("copyResults copies from the first exam into the second", async () => {
    const { requests } = mockFetch([{ body: { data: { bulkCopyStudentExamResults: { studentExamResults: [], errors: [] } } } }]);

    await client().exams.copyResults("from", "to");
    expect(requests[0]!.body.variables.input).toEqual({ studentId: "12345", studentExamId: "to", originalStudentExamId: "from" });
  });
});

describe("questions", () => {
  test("search sends the unit level and the student", async () => {
    const result = { totalCount: 0, nodes: [], pageInfo: {} };
    const { requests } = mockFetch([{ body: { data: { searchQuestions: result } } }]);

    await client().questions.search({ unitId: "u1", hierarchy: 6, gradeCode: "8" });
    expect(requests[0]!.body.variables).toMatchObject({ unitId: "u1", searchHierarchy: 6, gradeCode: "8", studentId: "12345", first: 20 });
  });

  test("unitHierarchy picks the deepest level a unit has", async () => {
    const { unitHierarchy } = await import("../src/index.ts");
    expect(unitHierarchy({ middleUnit: "方程式", smallUnit: "一次方程式" })).toBe(6);
    expect(unitHierarchy({ middleUnit: "方程式", smallUnit: null })).toBe(5);
    expect(unitHierarchy({ middleUnit: null, smallUnit: null })).toBe(4);
  });
});

describe("bookmarks", () => {
  test("treats null errors as success", async () => {
    const { requests } = mockFetch([
      { body: { data: { questionBookmarks: { bookmarkedQuestionIds: ["q1"], unbookmarkedQuestionIds: [], errors: null } } } },
    ]);

    await client().bookmarks.addQuestions(["q1"]);
    expect(requests[0]!.body.variables.input).toEqual({ bookmarkOn: ["q1"] });
  });
});

describe("print", () => {
  test("submit throws when the backend reports failure", async () => {
    mockFetch([
      { body: { data: { submitPrintRequest: { success: false, message: "プリンターが見つかりません", pdfUrl: null, errors: [] } } } },
    ]);
    expect(
      client().print.submit({ isClass: true, questionIds: ["q1"], todoType: "PRACTICE", includeExplanation: false }),
    ).rejects.toThrow("プリンターが見つかりません");
  });
});
