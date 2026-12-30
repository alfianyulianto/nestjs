import {UserRepository} from "./user-repository";
import {PrismaService} from "../prisma/prisma/prisma.service";
import {Logger} from "winston";
import {ConfigService} from "@nestjs/config";

describe("UserRepository", () => {
    it("should be defined", () => {
        const logger = new Logger();
        expect(new UserRepository(new PrismaService(new ConfigService(), logger), logger)).toBeDefined();
    });
});
