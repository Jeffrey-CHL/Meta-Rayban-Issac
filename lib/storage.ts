import AsyncStorage from "@react-native-async-storage/async-storage";
import { Purchase, Sale, Inventory } from "./types";
import { initialInventory } from "./constants";

const KEYS = {
  PURCHASES: "purchases",
  SALES: "sales",
  INVENTORY: "inventory",
};

// ---- Purchases ----

export async function getPurchases(): Promise<Purchase[]> {
  const raw = await AsyncStorage.getItem(KEYS.PURCHASES);
  return raw ? JSON.parse(raw) : [];
}

export async function savePurchase(purchase: Purchase): Promise<void> {
  const list = await getPurchases();
  list.push(purchase);
  await AsyncStorage.setItem(KEYS.PURCHASES, JSON.stringify(list));
}

export async function deletePurchase(id: number): Promise<void> {
  const list = await getPurchases();
  await AsyncStorage.setItem(
    KEYS.PURCHASES,
    JSON.stringify(list.filter((p) => p.id !== id))
  );
}

// ---- Sales ----

export async function getSales(): Promise<Sale[]> {
  const raw = await AsyncStorage.getItem(KEYS.SALES);
  return raw ? JSON.parse(raw) : [];
}

export async function saveSale(sale: Sale): Promise<void> {
  const list = await getSales();
  list.push(sale);
  await AsyncStorage.setItem(KEYS.SALES, JSON.stringify(list));
}

export async function updateSale(updated: Sale): Promise<void> {
  const list = await getSales();
  const idx = list.findIndex((s) => s.id === updated.id);
  if (idx !== -1) {
    list[idx] = updated;
    await AsyncStorage.setItem(KEYS.SALES, JSON.stringify(list));
  }
}

export async function deleteSale(id: number): Promise<void> {
  const list = await getSales();
  await AsyncStorage.setItem(
    KEYS.SALES,
    JSON.stringify(list.filter((s) => s.id !== id))
  );
}

// ---- Inventory ----

export async function getInventory(): Promise<Inventory> {
  const raw = await AsyncStorage.getItem(KEYS.INVENTORY);
  if (!raw) return initialInventory();
  const stored = JSON.parse(raw) as Inventory;
  // Merge with initial to ensure all SKUs exist
  return { ...initialInventory(), ...stored };
}

export async function setInventory(inv: Inventory): Promise<void> {
  await AsyncStorage.setItem(KEYS.INVENTORY, JSON.stringify(inv));
}

export async function addInventory(key: string, delta: number): Promise<Inventory> {
  const inv = await getInventory();
  inv[key] = (inv[key] ?? 0) + delta;
  await setInventory(inv);
  return inv;
}

// ---- Clear all ----

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.PURCHASES,
    KEYS.SALES,
    KEYS.INVENTORY,
  ]);
}
