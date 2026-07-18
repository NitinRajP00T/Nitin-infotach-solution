import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { usersService } from './users.service';
import { CreateUserBody, UpdateUserBody, UserIdParam } from './users.validation';

export const usersController = {
  getUsers: asyncHandler(async (_req: Request, res: Response) => {
    const users = await usersService.getUsers();
    return sendSuccess(res, 'Users retrieved successfully', { users });
  }),

  getUserById: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as UserIdParam;
    const user = await usersService.getUserById(id);
    return sendSuccess(res, 'User retrieved successfully', { user });
  }),

  createUser: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateUserBody;
    const user = await usersService.createUser(body);
    return sendSuccess(res, 'User created successfully', { user }, 201);
  }),

  updateUser: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as UserIdParam;
    const body = req.body as UpdateUserBody;
    const user = await usersService.updateUser(id, body);
    return sendSuccess(res, 'User updated successfully', { user });
  }),

  deleteUser: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as UserIdParam;
    await usersService.deleteUser(id);
    return sendSuccess(res, 'User deleted successfully');
  }),
};
