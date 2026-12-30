import {ArgumentsHost, Catch, ExceptionFilter} from "@nestjs/common";
import {ZodError} from "zod";

@Catch(ZodError)
export class ValidationFilter implements ExceptionFilter {
    catch(exception: ZodError, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        // const request = ctx.getRequest();


        response.status(400).json({
            errors: exception.issues,
        });
    }
}
