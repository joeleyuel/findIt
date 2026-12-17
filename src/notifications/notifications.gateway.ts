
import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { UserRole } from '../auth/user.model.js';

interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  },
})
export class NotificationsGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;

      if (typeof token !== 'string' || !token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        token,
        {
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
          algorithms: ['HS256'],
        },
      );

      if (!Number.isInteger(payload.sub) || payload.sub <= 0) {
        client.disconnect();
        return;
      }

      client.data.userId = payload.sub;
      client.data.role = payload.role;

      void client.join(`user-${payload.sub}`);

      if (payload.role === UserRole.ADMIN) {
        void client.join('admins');
        }
    } catch {
      client.disconnect();
    }
  }

  notifyUser(userId: number, message: string) {
    this.server.to(`user-${userId}`).emit('notification', {
      message,
    });
  }

  notifyAdmins(message: string) {
    this.server.to('admins').emit('admin-notification', {
      message,
    });
  }
}
