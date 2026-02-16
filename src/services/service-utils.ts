import { sleep } from "@/lib/utils";

export async function withDelay<T>(data: T) {
  const delay = 200 + Math.random() * 400;
  await sleep(delay);
  return data;
}
