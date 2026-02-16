import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";
import type { User } from "@/types";

export type CreateUserInput = Omit<User, "id"> & { password: string };

export async function listUsers() {
  return withDelay([...mockDb.users]);
}

export async function updateUser(id: string, data: Partial<User>) {
  const user = mockDb.users.find((item) => item.id === id);
  if (!user) return withDelay(null);
  if (data.email && data.email !== user.email) {
    const nextEmail = data.email.trim().toLowerCase();
    const emailInUse = mockDb.users.some((item) => item.id !== user.id && item.email.toLowerCase() === nextEmail);
    if (emailInUse) {
      throw new Error("Email sudah digunakan");
    }
    const prevEmail = user.email.toLowerCase();
    const currentPassword = mockDb.credentials[prevEmail];
    delete mockDb.credentials[prevEmail];
    if (currentPassword) {
      mockDb.credentials[nextEmail] = currentPassword;
    }
    data.email = nextEmail;
  }
  Object.assign(user, data);
  return withDelay(user);
}

export async function createUser(data: CreateUserInput) {
  const email = data.email.trim().toLowerCase();
  const emailInUse = mockDb.users.some((item) => item.email.toLowerCase() === email);
  if (emailInUse) {
    throw new Error("Email sudah digunakan");
  }

  const user: User = {
    id: `user-${mockDb.users.length + 1}`,
    name: data.name.trim(),
    email,
    role: data.role,
    outletId: data.outletId
  };
  mockDb.credentials[email] = data.password;
  mockDb.users.push(user);
  return withDelay(user);
}
