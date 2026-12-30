import {NestFactory} from "@nestjs/core";
import {AppModule} from "./app.module";
import {NestExpressApplication} from "@nestjs/platform-express";
import {join} from "path";
import mustacheExpress from "mustache-express";
import {ConfigService} from "@nestjs/config";
import {WINSTON_MODULE_NEST_PROVIDER} from "nest-winston";
import {ValidationFilter} from "./validation/validation.filter";

async function bootstrap() {
    // saat aplikasi nest dijalankan, maka akan memanggil method create() dari NestFactory untuk membuat instance dari AppModule yang ada di file app.module.ts
    // method creat() merupakan generic function yang akan mengembalikan instance dari module yang kita buat, dalam hal ini AppModule
    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
        cookies: {
            secret: "MY_SCREAT_KEY",
        },
        // logger: WinstonModule.createLogger({
        //     format: winston.format.json(),
        //     level: "debug",
        //     transports: [
        //         new winston.transports.Console({}),
        //     ],
        // }),
        bufferLogs: true,
    });

    // // Untuk menggunakan logger dari winston, kita harus menambahkan app.useLogger() dan mengirimkan provider dari winston ke dalamnya
    const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
    app.useLogger(logger);

    app.setBaseViewsDir(join(process.cwd(), "/views"));
    app.setViewEngine("mustache");
    app.engine("mustache", mustacheExpress());

    // menggunakan filter ValidationFilter
    app.useGlobalFilters(new ValidationFilter());

    // mengaktifkan Shotdown Hooks untuk menangani event shutdown, seperti SIGINT dan SIGTERM
    app.enableShutdownHooks();

    // Get Configuration from .env file
    // await app.listen(process.env.PORT ?? 3000);
    const configService = app.get<ConfigService>(ConfigService);
    await app.listen(configService.get<string>("PORT") ?? 3000);
}

bootstrap();
