import {Controller, Get, Query} from "@nestjs/common";
import {AppService} from "./app.service";
import {UserService} from "./user/user.service";

@Controller()
export class AppController {
    constructor(
        private readonly appService: AppService,
        // Shared Module
        private userService: UserService, // inject UserService dari UserModule karena sudah di export di UserModule
    ) {
    }

    @Get()
    getHello(): string {
        return this.appService.getHello();
    }

    @Get("say-hello")
    // @UseFilters(ValidationFilter) // menggunakan filter ValidationFilter
    sayHello(@Query("name") name: string): string {
        return this.userService.sayHello(name);
    }
}
