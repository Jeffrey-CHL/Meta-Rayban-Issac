export interface Purchase {
  id: number;
  color: "黑色" | "沙色";
  size: "Standard" | "Large";
  band: "1" | "2" | "3";
  qty: number;
  costUsd: number;
  date: string; // YYYY-MM-DD
  rate: number;
}

export interface Sale {
  id: number;
  color: "黑色" | "沙色";
  size: "Standard" | "Large";
  band: "1" | "2" | "3";
  buyer: string;
  priceRmb: number;
  payment: "微信" | "支付宝" | "闲鱼平台" | "Zelle" | "现金" | "Venmo" | "PayPal" | "银行转账";
  paid: boolean;
  needShipping: boolean;
  shippingRmb: number;
  shippingPayer: "卖家承担" | "买家承担" | null;
  needTax: boolean;
  taxRmb: number;
  taxPayer: "我包税" | "买家自付" | null;
  date: string;
  note: string;
  rate: number;
}

export type Inventory = Record<string, number>;
