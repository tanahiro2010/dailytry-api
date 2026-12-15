import * as docs from "../documents/goals.ts";
import type {
  AchieveGoalMutation,
  AchieveGoalVariables,
  CreateGoalMutation,
  CreateGoalVariables,
  GoalQuery,
  GoalsQuery,
  GoalsVariables,
  GoalVariables,
  UpdateGoalMutation,
  UpdateGoalVariables,
} from "../generated/operations.ts";
import type { StudentGoalStatusEnum } from "../generated/schema.ts";
import { mutationResult, Resource } from "./resource.ts";

export type Goal = NonNullable<GoalsQuery["student"]>["studentGoals"][number];
export type GoalDetail = NonNullable<GoalQuery["viewer"]["studentGoal"]>;

export type GoalInput = {
  contents: string;
  /** The goal is due at the end of this month. */
  dueYear: number;
  /** 1-12 */
  dueMonth: number;
};

/** Long-term goals (ゴール). */
export class GoalsResource extends Resource {
  /** Goals in progress (`CONTINUED`, the default) or achieved (`ACHIEVED`). */
  async list(status: StudentGoalStatusEnum = "CONTINUED"): Promise<{ goals: Goal[]; canCreate: boolean }> {
    const data = await this.request<GoalsQuery, GoalsVariables>(docs.GOALS, { studentId: this.studentId, status });
    return { goals: data.student?.studentGoals ?? [], canCreate: data.student?.isStudentGoalCreatable ?? false };
  }

  /** A goal with its change history. */
  async get(id: string): Promise<GoalDetail | null> {
    const data = await this.request<GoalQuery, GoalVariables>(docs.GOAL, { studentId: this.studentId, studentGoalId: id });
    return data.viewer.studentGoal;
  }

  async create(input: GoalInput): Promise<Goal> {
    const data = await this.request<CreateGoalMutation, CreateGoalVariables>(docs.CREATE_GOAL, {
      input: { studentId: this.studentId, contents: input.contents, dueOnY: input.dueYear, dueOnM: input.dueMonth },
    });
    return mutationResult(data.registerStudentGoal, data.registerStudentGoal.studentGoal);
  }

  async update(id: string, input: GoalInput): Promise<Goal> {
    const data = await this.request<UpdateGoalMutation, UpdateGoalVariables>(docs.UPDATE_GOAL, {
      input: { studentId: this.studentId, id, contents: input.contents, dueOnY: input.dueYear, dueOnM: input.dueMonth },
    });
    return mutationResult(data.updateStudentGoal, data.updateStudentGoal.studentGoal);
  }

  /** Marks a goal as achieved. This cannot be undone. */
  async achieve(id: string): Promise<Goal> {
    const data = await this.request<AchieveGoalMutation, AchieveGoalVariables>(docs.ACHIEVE_GOAL, {
      input: { studentId: this.studentId, id },
    });
    return mutationResult(data.achieveStudentGoal, data.achieveStudentGoal.studentGoal);
  }
}
