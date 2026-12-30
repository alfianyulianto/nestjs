import {MiddlewareConsumer, Module, NestModule, RequestMethod} from "@nestjs/common";
import {AppController} from "./app.controller";
import {AppService} from "./app.service";
import {UserModule} from "./user/user.module";
import {ConfigModule} from "@nestjs/config";
import {WinstonModule} from "nest-winston";
import winston from "winston";
import {PrismaModule} from "./prisma/prisma.module";
import {ValidationModule} from "./validation/validation.module";
import {LogMiddleware} from "./log/log.middleware";
import {AuthMiddleware} from "./auth/auth.middleware";
import {APP_GUARD} from "@nestjs/core";
import {RoleGuard} from "./role/role.guard";

// application module merupakan module utama yang akan dijalankan oleh aplikasi nestjs
@Module({ // decorator untuk mendeklarasikan module
    imports: [ // // untuk import module lain jika diperlukan
        // WinstonModule digunakan untuk mengatur logging aplikasi
        WinstonModule.forRoot({
            format: winston.format.json(),
            level: "debug",
            transports: [
                new winston.transports.Console({}),
            ],
        }),

        UserModule, // kita meregister module user ke dalam module utama agar bisa digunakan

        // ConfigModule digunakan untuk membaca file .env dan mengatur konfigurasi aplikasi
        ConfigModule.forRoot({
            isGlobal: true, // agar ConfigModule bisa digunakan di seluruh module tanpa perlu mengimportnya lagi
        }),

        PrismaModule,

        ValidationModule.forRoot(true),
    ],
    controllers: [AppController], // untuk mendeklarasikan controller yang digunakan
    providers: [
        AppService,
        {
            // menambhakan global alias untuk RoleGuard
            provide: APP_GUARD,
            useClass: RoleGuard,
        },
    ], // untuk mendeklarasikan service yang digunakan
})

// Meregistrasikan LogMiddleware
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer): any {
        consumer
            .apply(LogMiddleware)
            .forRoutes("api/{*path}");
        consumer
            .apply(AuthMiddleware)
            .forRoutes({
                path: "/api/users/current",
                method: RequestMethod.GET,
            });
    }
}
