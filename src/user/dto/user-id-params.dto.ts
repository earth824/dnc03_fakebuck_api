import { z } from 'zod';

// Validated as an object so the error's field is "id". Checked before the
// query because the column is a Postgres uuid: any other string makes Prisma
// throw, which would surface as a 500.
export const userIdParamsSchema = z.object({
  id: z.uuid('User id must be a valid UUID'),
});

export type UserIdParamsDto = z.infer<typeof userIdParamsSchema>;
