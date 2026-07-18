import { AppError } from '../../middleware/error.middleware';
import { usersRepository } from './users.repository';
import { CreateUserBody, UpdateUserBody } from './users.validation';

export class UsersService {
  async getUsers() {
    const users = await usersRepository.findAll();
    return users.map((user) => user.toSafeObject());
  }

  async getUserById(userId: string) {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.toSafeObject();
  }

  async createUser(input: CreateUserBody) {
    const exists = await usersRepository.existsByEmail(input.email);
    if (exists) {
      throw new AppError('A user with this email already exists', 409);
    }

    const user = await usersRepository.create(input);
    return user.toSafeObject();
  }

  async updateUser(userId: string, input: UpdateUserBody) {
    const user = await usersRepository.update(userId, input);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.toSafeObject();
  }

  async deleteUser(userId: string) {
    const user = await usersRepository.delete(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return { deletedUserId: userId };
  }
}

export const usersService = new UsersService();
