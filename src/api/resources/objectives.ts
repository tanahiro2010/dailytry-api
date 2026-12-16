import * as docs from "../documents/objectives.ts";
import type {
  BadgesQuery,
  BadgesVariables,
  CreateObjectiveMutation,
  CreateObjectiveVariables,
  DeleteObjectiveMutation,
  DeleteObjectiveVariables,
  ObjectiveQuery,
  ObjectivesQuery,
  ObjectivesVariables,
  ObjectiveVariables,
  RecordObjectiveProgressMutation,
  RecordObjectiveProgressVariables,
  SubjectCategoriesQuery,
  SubjectCategoriesVariables,
  UpdateObjectiveMutation,
  UpdateObjectiveVariables,
} from "../generated/operations.ts";
import type {
  DifficultyLevelEnum,
  HomeworkLoadEnum,
  StudentObjectiveStatusEnum,
  TeachingSpeedEnum,
} from "../generated/schema.ts";
import { mutationResult, Resource } from "./resource.ts";

export type Objective = NonNullable<ObjectivesQuery["student"]>["studentObjectives"][number];
export type ObjectiveDetail = NonNullable<ObjectiveQuery["viewer"]["studentObjective"]>;
export type Badge = BadgesQuery["badges"][number];
export type SubjectCategory = SubjectCategoriesQuery["subjectCategories"][number];

export type ObjectiveInput = {
  contents: string;
  /** The objective is due at the end of this month. */
  dueYear: number;
  /** 1-12 */
  dueMonth: number;
  /** IDs from `subjectCategories()`. */
  subjectCategoryIds: string[];
  /** Preferred lesson pace. */
  teachingSpeed: TeachingSpeedEnum;
  /** Preferred lesson difficulty. */
  difficultyLevel: DifficultyLevelEnum;
  /** Preferred amount of homework. */
  homeworkLoad: HomeworkLoadEnum;
};

/** Short-term objectives (目標) that lessons work towards. */
export class ObjectivesResource extends Resource {
  /** Objectives in progress (`CONTINUED`, the default), achieved (`ACHIEVED`) or deleted (`DELETED`). */
  async list(
    status: StudentObjectiveStatusEnum = "CONTINUED",
  ): Promise<{ objectives: Objective[]; canCreate: boolean }> {
    const data = await this.request<ObjectivesQuery, ObjectivesVariables>(docs.OBJECTIVES, {
      studentId: this.studentId,
      status,
    });
    return {
      objectives: data.student?.studentObjectives ?? [],
      canCreate: data.student?.isStudentObjectiveCreatable ?? false,
    };
  }

  /** An objective with its change history and the lessons that worked towards it. */
  async get(id: string): Promise<ObjectiveDetail | null> {
    const data = await this.request<ObjectiveQuery, ObjectiveVariables>(docs.OBJECTIVE, {
      studentId: this.studentId,
      studentObjectiveId: id,
    });
    return data.viewer.studentObjective;
  }

  async create(input: ObjectiveInput): Promise<Objective> {
    const data = await this.request<CreateObjectiveMutation, CreateObjectiveVariables>(docs.CREATE_OBJECTIVE, {
      input: { studentId: this.studentId, ...toObjectiveFields(input) },
    });
    return mutationResult(data.registerStudentObjective, data.registerStudentObjective.studentObjective);
  }

  async update(id: string, input: ObjectiveInput): Promise<Objective> {
    const data = await this.request<UpdateObjectiveMutation, UpdateObjectiveVariables>(docs.UPDATE_OBJECTIVE, {
      input: { studentId: this.studentId, id, ...toObjectiveFields(input) },
    });
    return mutationResult(data.updateStudentObjective, data.updateStudentObjective.studentObjective);
  }

  async delete(id: string): Promise<Objective> {
    const data = await this.request<DeleteObjectiveMutation, DeleteObjectiveVariables>(docs.DELETE_OBJECTIVE, {
      input: { studentId: this.studentId, id },
    });
    return mutationResult(data.deleteStudentObjective, data.deleteStudentObjective.studentObjective);
  }

  /** Records progress on an objective while keeping it in progress (継続中). */
  async recordProgress(id: string): Promise<Objective> {
    return this.#recordProgress(id, null);
  }

  /** Marks an objective as achieved with a badge from `badges()`. This cannot be undone. */
  async achieve(id: string, badgeCode: string): Promise<Objective> {
    return this.#recordProgress(id, badgeCode);
  }

  /** Badges that can be given when an objective is achieved. */
  async badges(): Promise<Badge[]> {
    const data = await this.request<BadgesQuery, BadgesVariables>(docs.BADGES, {});
    return data.badges;
  }

  /** Subject categories an objective can belong to. */
  async subjectCategories(): Promise<SubjectCategory[]> {
    const data = await this.request<SubjectCategoriesQuery, SubjectCategoriesVariables>(docs.SUBJECT_CATEGORIES, {});
    return data.subjectCategories;
  }

  async #recordProgress(id: string, badge: string | null): Promise<Objective> {
    const data = await this.request<RecordObjectiveProgressMutation, RecordObjectiveProgressVariables>(
      docs.RECORD_OBJECTIVE_PROGRESS,
      { input: { studentId: this.studentId, id, badge } },
    );
    return mutationResult(data.recordProgressOnStudentObjective, data.recordProgressOnStudentObjective.studentObjective);
  }
}

function toObjectiveFields(input: ObjectiveInput) {
  return {
    contents: input.contents,
    dueOnY: input.dueYear,
    dueOnM: input.dueMonth,
    subjectCategoryIds: input.subjectCategoryIds,
    teachingSpeed: input.teachingSpeed,
    difficultyLevel: input.difficultyLevel,
    homeworkLoad: input.homeworkLoad,
  };
}
