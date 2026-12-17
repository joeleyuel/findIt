
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  OnModuleInit,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { RegisterDto } from './dto/register.dto.js';
import { User, UserRole } from './user.model.js';

@Injectable()
export class AuthService implements OnModuleInit {
  private users: User[] = [];
  private nextId = 1;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const name = this.configService.get<string>('ADMIN_NAME');
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    if (!name || !email || !password) {
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = this.users.find(
      (user) => user.email === normalizedEmail,
    );

    if (existingAdmin) {
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    this.users.push({
      id: this.nextId++,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: UserRole.ADMIN,
    });
  }

  async register(registerDto: RegisterDto) {
    const email = registerDto.email.trim().toLowerCase();

    const existingUser = this.users.find(
      (user) => user.email === email,
    );

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      10,
    );

    const newUser: User = {
      id: this.nextId++,
      name: registerDto.name.trim(),
      email,
      password: hashedPassword,
      role: UserRole.STUDENT,
    };

    this.users.push(newUser);

    const { password: _password, ...safeUser } = newUser;

    return safeUser;
  }

  async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = this.users.find(
      (user) => user.email === normalizedEmail,
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
