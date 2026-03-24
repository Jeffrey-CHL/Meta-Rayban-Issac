const RATE_API = "https://open.er-api.com/v6/latest/USD";

export async function fetchUsdToCny(): Promise<number> {
  const res = await fetch(RATE_API);
  const data = await res.json();
  if (data?.rates?.CNY) return Number(data.rates.CNY);
  throw new Error("无法获取汇率");
}
