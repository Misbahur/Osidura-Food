import type { Metadata } from "next";
import { CustomerAccount } from "@/components/customer-account";

export const metadata: Metadata = {
  title: "Akun",
};

export default function AccountPage() {
  return <CustomerAccount />;
}
