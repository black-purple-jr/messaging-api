
import { describe, expect, it } from "vitest";

import User from "../../../src/models/User.js";
import * as friendshipRepository from "../../../src/repositories/friendship.js";

describe("Friendship repository integration", () => {
  describe("create", () => {
    const user1Id = "691234567890123456789012";
    const user2Id = "691234567890123456789099";

    it("should store user IDs in canonical order", async () => {
      const friendship = await friendshipRepository.create(
        user2Id,
        user1Id,
      );

      expect(friendship.user1Id.toString()).toBe(user1Id);
      expect(friendship.user2Id.toString()).toBe(user2Id);
    });

    it("should reject creating the same friendship twice", async () => {
      await friendshipRepository.create(user1Id, user2Id);

      await expect(
        friendshipRepository.create(user1Id, user2Id),
      ).rejects.toThrow();
    });

    it("should reject creating a friendship in reverse order", async () => {
      await friendshipRepository.create(user1Id, user2Id);

      await expect(
        friendshipRepository.create(user2Id, user1Id),
      ).rejects.toThrow();
    });
  });
});

describe("existsBetween", () => {
  const user1Id = "691234567890123456789012";
  const user2Id = "691234567890123456789099";
  const user3Id = "691234567890123456789100";

  it("should return true when users are friends", async () => {
    await friendshipRepository.create(user1Id, user2Id);

    const result = await friendshipRepository.existsBetween(
      user1Id,
      user2Id,
    );

    expect(result).toBeTruthy();
  });

  it("should return true when IDs are passed in reverse order", async () => {
    await friendshipRepository.create(user1Id, user2Id);

    const result = await friendshipRepository.existsBetween(
      user2Id,
      user1Id,
    );

    expect(result).toBeTruthy();
  });

  it("should return false when users are not friends", async () => {
    await friendshipRepository.create(user1Id, user2Id);

    const result = await friendshipRepository.existsBetween(
      user1Id,
      user3Id,
    );

    expect(result).toBeFalsy();
  });
});

describe("findAllByUserId", () => {
  async function createUser(username: string) {
    return User.create({
      username,
      email: `${username}@example.com`,
      displayName: username,
    });
  }

  it("should return all friendships for a user", async () => {
    const user1 = await createUser("user1");
    const user2 = await createUser("user2");
    const user3 = await createUser("user3");

    await friendshipRepository.create(
      user1._id.toString(),
      user2._id.toString(),
    );

    await friendshipRepository.create(
      user1._id.toString(),
      user3._id.toString(),
    );

    const friendships = await friendshipRepository.findAllByUserId(
      user1._id.toString(),
    );

    expect(friendships).toHaveLength(2);
  });

  it("should populate both user references", async () => {
    const user1 = await createUser("user1");
    const user2 = await createUser("user2");

    await friendshipRepository.create(
      user1._id.toString(),
      user2._id.toString(),
    );

    const friendships = await friendshipRepository.findAllByUserId(
      user1._id.toString(),
    );

    expect(friendships).toHaveLength(1);

    const friendship = friendships[0];

    expect(friendship?.user1Id).toHaveProperty("username");
    expect(friendship?.user2Id).toHaveProperty("username");
    expect(friendship?.user1Id).toHaveProperty("displayName");
    expect(friendship?.user2Id).toHaveProperty("displayName");
    expect(friendship?.user1Id).toHaveProperty("avatar");
  });

  it("should return an empty array when the user has no friendships", async () => {
    const user = await createUser("user1");

    const friendships = await friendshipRepository.findAllByUserId(
      user._id.toString(),
    );

    expect(friendships).toEqual([]);
  });
});

describe("remove", () => {
  const user1Id = "691234567890123456789012";
  const user2Id = "691234567890123456789099";

  it("should remove a friendship", async () => {
    await friendshipRepository.create(user1Id, user2Id);

    const result = await friendshipRepository.remove(user1Id, user2Id);

    expect(result).not.toBeNull();

    const exists = await friendshipRepository.existsBetween(
      user1Id,
      user2Id,
    );

    expect(exists).toBeFalsy();
  });

  it("should remove a friendship when IDs are passed in reverse order", async () => {
    await friendshipRepository.create(user1Id, user2Id);

    const result = await friendshipRepository.remove(user2Id, user1Id);

    expect(result).not.toBeNull();
  });

  it("should return null when the friendship does not exist", async () => {
    const result = await friendshipRepository.remove(user1Id, user2Id);

    expect(result).toBeNull();
  });
});