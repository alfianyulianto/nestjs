import {CanActivate, ExecutionContext, Injectable} from "@nestjs/common";
import {Observable} from "rxjs";
import {Reflector} from "@nestjs/core";
import {Roles} from "./roles.decorator";

@Injectable()
export class RoleGuard implements CanActivate {
    // constructor(private role: string[]) {
    // }
    constructor(private reflector: Reflector) {
    }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const roles = this.reflector.getAllAndMerge(Roles, [context.getHandler(), context.getClass()]);
        console.info(`roles: ${JSON.stringify(roles)}`);

        const user = context.switchToHttp().getRequest().user;
        // return this.role.indexOf(user.role) != -1;
        return roles.some((role) => user.role === role);
    }
}
