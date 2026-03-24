export const COLORS_MAP: Record<string, string> = {
  "黑色": "#1a1a2e",
  "沙色": "#c2b280",
};

export const COLORS = ["黑色", "沙色"] as const;
export const SIZES = ["Standard", "Large"] as const;
export const BANDS = ["1", "2", "3"] as const;

export const PAYMENT_METHODS = [
  "微信", "支付宝", "闲鱼平台", "Zelle", "现金", "Venmo", "PayPal", "银行转账"
] as const;

export const DEFAULT_COST_USD = 874;
export const DEFAULT_TAX_RMB = 349;

// Design tokens
export const COLORS_THEME = {
  bg: "#000000",
  card: "#1c1c1e",
  input: "#2c2c2e",
  primary: "#0a84ff",
  success: "#30d158",
  warning: "#ff9f0a",
  danger: "#ff453a",
  purple: "#bf5af2",
  textPrimary: "#ffffff",
  textSecondary: "#8e8e93",
  textTertiary: "#636366",
  separator: "#38383a",
};

export const SKU_KEY = (color: string, size: string, band: string) =>
  `${color}-${size}-${band}`;

export const initialInventory = (): Record<string, number> => {
  const inv: Record<string, number> = {};
  COLORS.forEach((c) => {
    SIZES.forEach((s) => {
      BANDS.forEach((b) => {
        inv[SKU_KEY(c, s, b)] = 0;
      });
    });
  });
  return inv;
};
