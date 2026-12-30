import {Connection} from "./connection";
import {PrismaService} from "../prisma/prisma/prisma.service";
import {User} from "../generated/prisma/client";
import {Logger} from "winston";
import {WINSTON_MODULE_PROVIDER} from "nest-winston";
import {Inject} from "@nestjs/common";

export class UserRepository {
    connection: Connection;

    constructor(
        private prismaService: PrismaService,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) {
        this.logger.info("Create user repository");
    }

    save(name: string) {
        console.info(`save user with connection ${this.connection.getName()}`);
    }

    async create(firstName: string, lastName: string): Promise<User> {
        return this.prismaService.user.create({
            data: {
                first_name: firstName,
                last_name: lastName,
            },
        });
    }
}

export function createUserRepository(connection: Connection, prismaService: PrismaService, logger: Logger): UserRepository {
    const repository = new UserRepository(prismaService, logger);
    repository.connection = connection;
    return repository;
}

