import { DEMO_DEFAULT_PASSWORD, mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";
import type { User } from "@/types";

export type LoginInput = { email: string; password: string };
export { DEMO_DEFAULT_PASSWORD };

export async function login(input: LoginInput): Promise<User> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const user = mockDb.users.find((item) => item.email.toLowerCase() === email);
  if (!user) {
    throw new Error("Akun tidak ditemukan");
  }

  const storedPassword = mockDb.credentials[email];
  if (storedPassword !== password) {
    throw new Error("Password salah");
  }

  return withDelay(user);
}

export async function logout() {
  return withDelay(true);
}

export async function getCurrentUser() {
  return withDelay(mockDb.users[0]);
}
