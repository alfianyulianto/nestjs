import {Inject, Injectable, OnModuleDestroy, OnModuleInit} from "@nestjs/common";
import {PrismaClient} from "../../generated/prisma/client";
import {PrismaMariaDb} from "@prisma/adapter-mariadb";
import {ConfigService} from "@nestjs/config";
import {Logger} from "winston";
import {WINSTON_MODULE_PROVIDER} from "nest-winston";


@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor(
        configService: ConfigService,
        @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    ) {
        const adapter = new PrismaMariaDb({
            database: configService.get("DATABASE_NAME"),
            user: configService.get("DATABASE_USER"),
            password: configService.get("DATABASE_PASSWORD"),
            host: configService.get("DATABASE_HOST"),
            port: configService.get("DATABASE_PORT"),
        });
        super({
            adapter,
            log: [
                {
                    emit: "event",
                    level: "query",
                },
                {
                    emit: "stdout",
                    level: "error",
                },
                {
                    emit: "stdout",
                    level: "info",
                },
                {
                    emit: "stdout",
                    level: "warn",
                },
            ],
        });
        this.logger.info("Create prisma service", {
            "context": PrismaService.name,
            "params": {
                database: configService.get("DATABASE_NAME"),
                user: configService.get("DATABASE_USER"),
                host: configService.get("DATABASE_HOST"),
                port: configService.get("DATABASE_PORT"),
            },
        });
    }

    onModuleInit() {
        this.$connect();
        this.logger.info("Connect Prisma");
    }

    onModuleDestroy() {
        this.$disconnect();
        this.logger.info("Disconnect Prisma");
    }
}

