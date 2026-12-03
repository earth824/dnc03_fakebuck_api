import { z } from 'zod';

// Validated as an object so the error's field is "userId", and before any
// query because the columns are Postgres uuids (any other string would make
// Prisma throw, surfacing as a 500).
//
// Lowercased so that toPair sorts it like Postgres does and so that comparing
// it with the signed-in user's id catches yourself in any letter case.
export const friendUserIdParamsSchema = z.object({
  userId: z
    .uuid('User id must be a valid UUID')
    .transform((id) => id.toLowerCase()),
});

export type FriendUserIdParamsDto = z.infer<typeof friendUserIdParamsSchema>;
