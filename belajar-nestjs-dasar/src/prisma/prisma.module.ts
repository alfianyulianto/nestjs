import {Global, Module} from "@nestjs/common";
import {PrismaService} from "./prisma/prisma.service";

@Global() // untuk membuat global module, sehingga bisa digunakan di module lain tanpa perlu mengimportnya lagi, kita cukup menambahkan ke app.module.ts saja
@Module({
    providers: [
        PrismaService,
    ],
    exports: [PrismaService],
})
export class PrismaModule {
}
