import z from "zod";

export class LoginUserRequest {
    username: string;
    password: string;
}

export const loginRequestSchema = z.object({
    username: z.string().min(3).max(50),
    password: z.string().min(3).max(50),
});

export const querySchema = z.string().min(3).max(50);
