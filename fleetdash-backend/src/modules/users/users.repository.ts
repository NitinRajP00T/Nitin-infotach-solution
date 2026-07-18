import User, { IUser } from '../../database/models/User.model';
import { CreateUserBody, UpdateUserBody } from './users.validation';

export class UsersRepository {
  async findAll(): Promise<IUser[]> {
    return User.find().sort({ createdAt: -1 });
  }

  async findById(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  }

  async create(data: CreateUserBody): Promise<IUser> {
    const user = new User(data);
    return user.save();
  }

  async update(userId: string, data: UpdateUserBody): Promise<IUser | null> {
    const user = await User.findById(userId);
    if (!user) {
      return null;
    }

    Object.assign(user, data);
    await user.save();
    return user;
  }

  async delete(userId: string): Promise<IUser | null> {
    return User.findByIdAndDelete(userId);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await User.countDocuments({ email: email.toLowerCase() });
    return count > 0;
  }
}

export const usersRepository = new UsersRepository();
