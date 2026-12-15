import { MODULE_A1_1 } from './a1/module-a1-1';
import type { CourseModule, ExerciseDef, Lesson } from './types';

/** Modules publiés (rédigés et testés). Les autres niveaux restent « à venir » dans la carte du programme. */
export const MODULES: CourseModule[] = [MODULE_A1_1];

const lessons = new Map<string, Lesson>();
const exercises = new Map<string, { exercise: ExerciseDef; lesson: Lesson }>();
for (const module of MODULES) {
  for (const lesson of module.lessons) {
    lessons.set(lesson.id, lesson);
    for (const exercise of [...lesson.exercises, lesson.transfer]) {
      if (exercises.has(exercise.id)) throw new Error(`Duplicate exercise id ${exercise.id}`);
      exercises.set(exercise.id, { exercise, lesson });
    }
  }
}

export function getLesson(id: string): Lesson | undefined {
  return lessons.get(id);
}

export function getExercise(id: string): ExerciseDef | undefined {
  return exercises.get(id)?.exercise;
}

export function getModuleOfLesson(lessonId: string): CourseModule | undefined {
  return MODULES.find((m) => m.lessons.some((l) => l.id === lessonId));
}

export function previousLesson(lesson: Lesson): Lesson | undefined {
  return getModuleOfLesson(lesson.id)?.lessons.find((l) => l.order === lesson.order - 1);
}

export function allLessons(): Lesson[] {
  return MODULES.flatMap((m) => m.lessons);
}
