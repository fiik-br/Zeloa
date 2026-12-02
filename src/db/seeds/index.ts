import { habits, routineTemplates, tips, conflictRules } from '@/content';
import { routines, routineSteps, tasks } from '@/db/schema';
import type { Database } from '@/db/database';

export { conflictRules, habits, routineTemplates, tips };

const seedCreatedAt = '1970-01-01T00:00:00.000Z';

export async function seedDatabase(db: Database): Promise<void> {
  await db.transaction(async (tx) => {
    if (habits.length > 0) {
      await tx
        .insert(tasks)
        .values(
          habits.map((habit) => ({
            id: habit.id,
            title: habit.title,
            description: habit.description,
            category: habit.category,
            recurrenceType: habit.recurrenceType,
            recurrenceConfig: habit.recurrenceConfig,
            timeOfDay: habit.timeOfDay,
            reminderTime: habit.reminderTime,
            active: true,
            isPreset: true,
            createdAt: seedCreatedAt,
          })),
        )
        .onConflictDoNothing({ target: tasks.id });
    }

    if (routineTemplates.length > 0) {
      await tx
        .insert(routines)
        .values(
          routineTemplates.map((template) => ({
            id: template.id,
            name: template.name,
            kind: template.kind,
            period: template.period,
            daysOfWeek: template.daysOfWeek,
            reminderTime: template.reminderTime,
            active: template.active,
          })),
        )
        .onConflictDoNothing({ target: routines.id });

      await tx
        .insert(routineSteps)
        .values(
          routineTemplates.flatMap((template) =>
            template.steps.map((step) => ({
              id: `${template.id}_step_${step.position}`,
              routineId: template.id,
              position: step.position,
              title: step.title,
              instruction: step.instruction,
              productId: step.productId,
              waitSeconds: step.waitSeconds,
            })),
          ),
        )
        .onConflictDoNothing({ target: routineSteps.id });
    }
  });
}
