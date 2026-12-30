import {
    Body,
    Controller,
    Cookies,
    Get,
    Header,
    HttpCode,
    HttpException,
    type HttpRedirectResponse,
    Inject,
    Param,
    ParseIntPipe,
    Post,
    Query,
    Redirect,
    Render,
    Req,
    Res,
    SignedCookies,
    UseInterceptors,
    UsePipes,
} from "@nestjs/common";
import type {Request, Response} from "express";
import {HttpAdapterHost} from "@nestjs/core";
import {UserService} from "./user.service";
import {Connection} from "./connection";
import {MailService} from "./mail";
import {UserRepository} from "./user-repository";
import {MemberService} from "./member.service";
import {ValidationPipe} from "../validation/validation.pipe";
import {loginRequestSchema, LoginUserRequest} from "../model/login.model";
import {TimeInterceptor} from "../time/time.interceptor";
import {Auth} from "../auth/auth.decorator";
import type {User} from "../generated/prisma/client";
import {Roles} from "../role/roles.decorator";

// Prefix path /api/users akan digunakan untuk semua route yang ada di controller ini
@Controller("/api/users")
export class UserController {
    // DEPENDENCY INJECTION
    // @Inject() // Inject decorator digunakan untuk melakukan dependency injection pada property userService
    // @Optional() // Optional decorator digunakan untuk menandai bahwa property userService bersifat optional, sehingga jika tidak ada provider yang sesuai, maka property ini akan bernilai undefined
    // private userService: UserService;

    constructor(
        private readonly userService: UserService, // standard provider
        private readonly connection: Connection, // class providers
        private readonly mailService: MailService, // value provider
        private readonly userRepository: UserRepository, // factory provider

        // jika mengguakan alias provider, kita harus menggunakan @Inject() untuk melakukan dependency injection pada property
        @Inject("EMAIL_SERVICE") private readonly emailService: MailService, // alias provider for MailService

        private readonly memberService: MemberService, // Module Reference
    ) {
    }

    // CUSTOM DECORATOR
    @Get("/current")
    // @UseGuards(new RoleGuard(["ADMIN"])) // menggunakan guard RoleGuard untuk memeriksa apakah user memiliki role ADMIN
    // @UseGuards(RoleGuard)
    @Roles(["ADMIN", "USER"]) // menggunakan decorator Roles untuk menandai bahwa route ini hanya bisa diakses oleh user dengan role ADMIN atau USER
    current(@Auth() user: User): Record<string, any> {
        return {
            data: user,
        };
    }

    // PIPE
    @Post("/login")
    // @UseFilters(ValidationFilter) // menggunakan filter ValidationFilter
    @UsePipes(new ValidationPipe(loginRequestSchema)) // menggunakan pipe ValidationPipe untuk validasi request body
    // login(@Body(new ValidationPipe(loginRequestSchema)) request: LoginUserRequest): string {
    // login(@Query("name") name: string, @Body() request: LoginUserRequest): string {
    //     return `Hello ${name} your username is ${request.username} and your password is ${request.password}`;
    // }
    @UseInterceptors(TimeInterceptor)
    login(@Query("name") name: string, @Body() request: LoginUserRequest): any {
        return {
            data: `Hello ${name} your username is ${request.username} and your password is ${request.password}`,
        };
    }

    @Get("/connection")
    getConnection(): string {
        this.mailService.send();

        this.memberService.getConnectionName();
        this.memberService.sendEmail();

        return this.connection.getName();
    }

    @Post("/create")
    async save(@Body("first_name") firstName: string, @Body("last_name") lastName: string): Promise<string> {
        if (!firstName) {
            throw new HttpException({
                error: " first_name is required",
            }, 400);
        }
        const user = await this.userRepository.create(firstName, lastName);
        return `User created: ${user.first_name} ${user.last_name}`;
    }

    @Post()
    create(@Body() user: Record<string, any>, @Res() response: Response) {
        const userCreated = this.userService.create(user);
        response.status(201).json(userCreated);
    }

    // CONTROLLER METHOD
    @Post()
    post(): string {
        return "POST /api/users";
    }

    @Get("/sample")
    get(): string {
        return "GET /api/users/sample";
    }

    // VIEW
    @Get("/view/hello")
    @Render("index")
    viewHello() {
        return {
            title: "Template Engine Mustache",
            name: "Alfian Yulianto",
        };
    }

    // COOKIE
    @Inject()
    private readonly adapter: HttpAdapterHost;

    @Get("/set-cookie")
    setCookie(@Res({
                  passthrough: true, // agar kita bisa mengembalikan response ke client tanpa harus menggunakan response.send() atau response.json()
              }) response: unknown, // type unknown digunakan karena kita tidak tahu tipe data apa yang akan dikembalikan oleh response, bisa berupa string, object, array, dll
    ) {
        this.adapter.httpAdapter.setCookie(response, "Login", "true", {
            path: "/", // cookie hanya bisa diakses di path ini
            maxAge: 60, // 60 detik , maksimal umur cookie
            httpOnly: true, // cookie hanya bisa diakses oleh server, tidak bisa diakses oleh client
            signed: true, // cookie akan di sign dengan secret key yang ada di main.ts
        });
    }

    @Get("/get-signed-cookie")
    getSignedCookie(@SignedCookies("Login") login: string, @Res() response: Response) {
        response.send(`GET /api/users/get-signed-cookie, login: ${login}`);
    }

    @Get("/get-cookie")
    getCookie(@Cookies("name") name: string): string {
        return `GET /api/users/get-cookie, name: ${name}`;
    }

    // ASYNCHRONOUSE METHOD
    @Get("/hi")
    async sayHi(@Query("name") name: string): Promise<string> {
        return `Hi ${name || "Guest"}`;
    }

    // RESPONSE EXPRESS OBJECT
    @Get("/sample-response")
    sampleResponse(@Res() response: Response) {
        response.status(200).send("Sample Response");
    }

    @Get("/sample-response-json")
    // sampleResponseJson(@Res() response: Response) {
    //     response.status(200).json({
    //         data: "Hello, sample response json",
    //     });
    // }
    @HttpCode(200)
    @Header("Content-Type", "application/json")
    sampleResponseJson(): Record<string, string> {
        return {
            data: "Hello, sample response json",
        };
    }

    @Get("/redirect")
    @Redirect()
    redirect(): HttpRedirectResponse {
        return {
            url: "/api/users/sample-response",
            statusCode: 302,
        };
    }

    @Get("/redirect2")
    @Redirect("/api/users/alfian", 301)
    redirect2() {
    }

    // REQUEST EXPRESS OBJECT
    @Get("/hello")
    sayHello(@Query("first_name") firstName: string, @Query("last_name") lastName: string): string {
        return `Hello ${firstName} ${lastName}`;
    }

    @Get("/hello-with-request")
    sayHelloWithRequest(@Req() request: Request): string {
        return `Hello ${request.query.name || "Guest"}`;
    }

    @Get("/:id")
    // kita menggunakan ParseIntPipe untuk validasi bahwa parameter id yang dikirim oleh client adalah number
    getByID(@Param("id", ParseIntPipe) id: any): string {
        return `GET /api/users/${id}`;
    }

    // getByIDWithRequest(@Req() request: Request): string {
    //     return `GET /api/users/${request.params.id}`;
    // }
}
