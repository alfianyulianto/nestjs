import {ValidationPipe} from "./validation.pipe";
import z from "zod";
import {setFaker} from "zod-schema-faker/v4";
import {faker} from "@faker-js/faker";

describe("ValidationPipe", () => {
    it("should be defined", () => {
        const user = z.object({
            username: z.string().min(3).max(50),
            password: z.string().min(3).max(50),
        });

        setFaker(faker);
        // expect(new ValidationPipe(fake(user))).toBeDefined();
    });
});
