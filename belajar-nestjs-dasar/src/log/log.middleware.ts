import {Inject, Injectable, NestMiddleware} from "@nestjs/common";
import {WINSTON_MODULE_PROVIDER} from "nest-winston";
import {Logger} from "winston";

@Injectable()
export class LogMiddleware implements NestMiddleware {
    constructor(@Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger) {
    }

    use(req: any, res: any, next: () => void) {
        this.logger.info(`Receive request from ${req.ip} ${req.method} ${req.originalUrl}`);
        next();
    }
}
