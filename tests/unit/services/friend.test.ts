
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as friendshipRepository from "@/repositories/friendship.js";
import AppError from "@/utils/app-error.js";
import * as friendService from "@/services/friend.js";

vi.mock("@/repositories/friendship.js", () => ({
  findAllByUserId: vi.fn(),
  remove: vi.fn(),
}));

describe("Friend service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllFriends", () => {
    const userId = "691234567890123456789012";

    it("should return an empty array when the user has no friends", async () => {
      vi.mocked(friendshipRepository.findAllByUserId)
        .mockResolvedValue([]);

      const result = await friendService.getAllFriends(userId);

      expect(result).toEqual([]);
      expect(friendshipRepository.findAllByUserId)
        .toHaveBeenCalledWith(userId);
    });

    it("should return the other user when the authenticated user is user1", async () => {
      const friend = {
        _id: "691234567890123456789099",
        username: "friend",
      };

      vi.mocked(friendshipRepository.findAllByUserId)
        .mockResolvedValue([
          {
            user1Id: { _id: userId },
            user2Id: friend,
          },
        ] as never);

      const result = await friendService.getAllFriends(userId);

      expect(result).toEqual([friend]);
    });

    it("should return the other user when the authenticated user is user2", async () => {
      const friend = {
        _id: "691234567890123456789099",
        username: "friend",
      };

      vi.mocked(friendshipRepository.findAllByUserId)
        .mockResolvedValue([
          {
            user1Id: friend,
            user2Id: { _id: userId },
          },
        ] as never);

      const result = await friendService.getAllFriends(userId);

      expect(result).toEqual([friend]);
    });

    it("should return all friends from multiple friendships", async () => {
      const friend1 = {
        _id: "691234567890123456789099",
        username: "friend1",
      };

      const friend2 = {
        _id: "691234567890123456789100",
        username: "friend2",
      };

      vi.mocked(friendshipRepository.findAllByUserId)
        .mockResolvedValue([
          {
            user1Id: { _id: userId },
            user2Id: friend1,
          },
          {
            user1Id: friend2,
            user2Id: { _id: userId },
          },
        ] as never);

      const result = await friendService.getAllFriends(userId);

      expect(result).toEqual([friend1, friend2]);
    });
  });

  describe("removeFriend", () => {
    const userId = "691234567890123456789012";
    const friendId = "691234567890123456789099";

    it("should remove a friendship successfully", async () => {
      vi.mocked(friendshipRepository.remove)
        .mockResolvedValue({} as never);

      await expect(
        friendService.removeFriend(userId, friendId),
      ).resolves.toBeUndefined();

      expect(friendshipRepository.remove)
        .toHaveBeenCalledWith(userId, friendId);
    });

    it("should throw a 404 error when the friendship does not exist", async () => {
      vi.mocked(friendshipRepository.remove)
        .mockResolvedValue(null);

      await expect(
        friendService.removeFriend(userId, friendId),
      ).rejects.toThrow(AppError);

      await expect(
        friendService.removeFriend(userId, friendId),
      ).rejects.toMatchObject({
        message: "Friendship not found",
        statusCode: 404,
      });
    });
  });
});
