import {Injectable, NestMiddleware, UnauthorizedException} from "@nestjs/common";
import {PrismaService} from "../prisma/prisma/prisma.service";

@Injectable()
export class AuthMiddleware implements NestMiddleware {
    constructor(private readonly prismaService: PrismaService) {
    }

    async use(req: any, res: any, next: () => void) {
        const username = Number(req.headers["x-username"]);
        if (!username) {
            throw new UnauthorizedException("Missing x-username header", {
                description: "Unauthorized",
            });
        }

        const user = await this.prismaService.user.findUnique({
            where: {
                id: username,
            },
        });

        if (!user) {
            throw new UnauthorizedException("User not found", {
                description: "Unauthorized",
            });
        } else {
            req.user = user;
            next();
        }
    }
}
