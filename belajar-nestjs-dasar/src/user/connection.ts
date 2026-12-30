import {Injectable} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";

export abstract class Connection {
    abstract getName(): string
}

@Injectable()
export class MySQLConnection extends Connection {
    getName(): string {
        return "MYSQL";
    }
}


@Injectable()
export class MongoDBConnection extends Connection {
    getName(): string {
        return "MONGODB";
    }
}

// Get Configuration from .env file
export function createConnection(configService: ConfigService): Connection {
    if (configService.get<string>("DATABASE") === "mysql") {
        return new MySQLConnection();
    } else {
        return new MongoDBConnection();
    }
}