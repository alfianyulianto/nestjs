import {Module} from "@nestjs/common";
import {UserController} from "./user.controller";
import {UserService} from "./user.service";
import {Connection, createConnection} from "./connection";
import {mailService, MailService} from "./mail";
import {MemberService} from "./member.service";
import {ConfigService} from "@nestjs/config";
import {UserRepository} from "./user-repository";

@Module({
    imports: [
        // PrismaModule, // karena kita sudah membuat PrismaModule sebagai global module, maka tidak perlu mengimportnya lagi di module lain
    ],
    controllers: [UserController],
    providers: [
        // Standard Provider
        UserService,
        // {
        //     // Class Provider
        //     provide: Connection,
        //     useClass: process.env.DATABASE == "mysql" ? MySQLConnection : MongoDBConnection,
        // },
        {
            provide: Connection,
            useFactory: createConnection,
            inject: [ConfigService],
        },
        {
            // Value Provider
            provide: MailService,
            useValue: mailService,
        },
        UserRepository,
        // {
        //     // Factory Provider
        //     provide: UserRepository,
        //     useFactory: createUserRepository,
        //     inject: [Connection, PrismaService, WINSTON_MODULE_NEST_PROVIDER],
        // },
        {
            // Alisa Provider
            provide: "EMAIL_SERVICE",
            useExisting: MailService,
        },
        MemberService,
    ],

    // Shared Module
    exports: [ // export provider agar bisa digunakan di module lain, misal di AppModule
        // jika UserService tidak di export, maka tidak bisa digunakan di Module lain, misal di AppModule
        UserService,
    ],
})
export class UserModule {
}
