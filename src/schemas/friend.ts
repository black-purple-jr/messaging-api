import { z } from "zod";

export const friendParamsSchema = z.object({
  friendId: z.string().regex(/^[0-9a-fA-F]{24}$/, {
    message: "Invalid friend ID",
  }),
});