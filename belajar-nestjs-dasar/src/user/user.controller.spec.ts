import {Test, TestingModule} from "@nestjs/testing";
import {UserController} from "./user.controller";
import httpMocks from "node-mocks-http";
import {UserService} from "./user.service";
import {Connection, MongoDBConnection, MySQLConnection} from "./connection";
import {mailService, MailService} from "./mail";
import {UserRepository} from "./user-repository";

describe("UserController", () => {
    let controller: UserController;

    beforeEach(async () => {
        const mockUserService = {
            create: jest.fn().mockReturnValueOnce({
                id: "alfian",
                name: "Alfian Yulianto",
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [UserController],
            imports: [],
            providers: [
                // Standard Provider
                UserService,
                {
                    // Value Provider
                    provide: UserService,
                    useValue: mockUserService,
                },
                {
                    // Class Provider
                    provide: Connection,
                    useClass: process.env.DATABASE == "mysql" ? MySQLConnection : MongoDBConnection,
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
                //     inject: [Connection, PrismaClient],
                // },
                {
                    // Alias Provider
                    provide: "EMAIL_SERVICE",
                    useExisting: MailService,
                },
            ],
        }).compile();

        controller = module.get<UserController>(UserController);
    });

    it("should be can say hi", async () => {
        expect(await controller.sayHi("Alfian")).toBe("Hi Alfian");

        await expect(controller.sayHi("")).resolves.toBe("Hi Guest");
    });

    it("should be can say hello ", () => {
        const mockExpressRequest = httpMocks.createRequest({
            query: {
                name: "Alfian",
            },
        });
        expect(controller.sayHelloWithRequest(mockExpressRequest)).toBe("Hello Alfian");
    });

    it("should be can show cancel response", () => {
        const mockExpressResponse = httpMocks.createResponse();
        controller.sampleResponse(mockExpressResponse);
        expect(mockExpressResponse.statusCode).toBe(200);
        expect(mockExpressResponse._getData()).toBe("Sample Response");
    });

    it("should use mocking for user service", async () => {
        const mockExpressRequest = httpMocks.createRequest();
        const mockExpressResponse = httpMocks.createResponse();

        controller.create(mockExpressRequest.body, mockExpressResponse);

        expect(mockExpressResponse.statusCode).toBe(201);
        expect(mockExpressResponse._getJSONData()).toEqual({
            id: "alfian",
            name: "Alfian Yulianto",
        });
    });

    it("should be able to get connection", () => {
        expect(controller.getConnection()).toBe("MONGODB");
    });

    it("should be able to get mysql connection", () => {
        expect(controller.getConnection()).toBe("MYSQL");
    });
});
