import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";

export async function listCustomers(search?: string) {
  let data = [...mockDb.customers];
  if (search) {
    const q = search.toLowerCase();
    data = data.filter(
      (customer) =>
        customer.name.toLowerCase().includes(q) ||
        customer.phone.includes(q)
    );
  }
  return withDelay(data);
}

export async function getCustomerById(id: string) {
  const customer = mockDb.customers.find((item) => item.id === id) ?? null;
  return withDelay(customer);
}
