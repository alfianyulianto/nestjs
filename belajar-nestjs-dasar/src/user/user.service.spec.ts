import {Test, TestingModule} from "@nestjs/testing";
import {UserService} from "./user.service";
import {ValidationService} from "../validation/validation.service";

describe("UserService", () => {
    let service: UserService;
    let validationService: ValidationService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                ValidationService,
            ],
        }).compile();

        service = module.get<UserService>(UserService);
        validationService = module.get<ValidationService>(ValidationService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });

    it("should be able to say hello", () => {
        const result = service.sayHello("A");
        expect(result).toBe("Hello A");
    });

    it("should can mock partial class", () => {
        jest.spyOn(validationService, "validate").mockImplementation((schema, data) => {
            return data;
        });
        expect(service.sayHello("F")).toBe("Hello F");
    });
});
