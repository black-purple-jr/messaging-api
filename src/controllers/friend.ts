import type { Request, Response, NextFunction } from "express";
import * as friendService from "@/services/friend.js";
import AppError from "@/utils/app-error.js";


export async function getAllFriends(req: Request, res: Response, next: NextFunction) {
  try {
    const friends = await friendService.getAllFriends(req.user!.id);

    res.status(200).json({ friends });
  } catch (error) {
    next(error);
  }
}


export async function removeFriend(req: Request, res: Response, next: NextFunction) {
  try {
    const { friendId } = req.params;

    if (typeof friendId !== "string") {
      throw new AppError("Invalid friend ID", 400);
    }

    await friendService.removeFriend(req.user!.id, friendId);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}