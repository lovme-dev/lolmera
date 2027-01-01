import { env } from "../runtime.server";
// Wallet eligibility is shared by checkout and payment creation.
const walletPackages = [
  { id: '3350uc', productAmount: '1107+921', price: 3420 },
  { id: '6720uc', productAmount: '2250+1558', price: 7980 },
  { id: '10904uc', productAmount: '3600+2302', price: 11732 },
  { id: '14668uc', productAmount: '5760+2734', price: 15390 },
] as const;

export function isWalletPackageEligible(input: {
  price: number;
  id?: string;
  productAmount?: string;
  productType?: string;
}): boolean {
  if (input.productType && input.productType !== 'pubg_uc') return false;
  return walletPackages.some(pkg =>
    pkg.price === input.price &&
    (input.id ? pkg.id === input.id : pkg.productAmount === input.productAmount)
  );
}