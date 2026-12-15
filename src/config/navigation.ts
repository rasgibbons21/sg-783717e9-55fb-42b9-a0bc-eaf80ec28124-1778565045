import { Flower2, GraduationCap, Home, LineChart, Map, NotebookPen, UserRound, Wrench, type LucideIcon } from "lucide-react";
import type { BloomIconName } from "@/config/icons";

export interface NavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  /** Ras's illustrated icon for this tab, used in the phone tab bar. */
  bloomIcon?: BloomIconName;
  /** Other paths that light up this tab. */
  also?: string[];
  /** Shown in the phone tab bar. */
  mobile?: boolean;
  /** Extra paths that light up this tab on the phone only. */
  mobileAlso?: string[];
}

// Wide screens show every tab. The five marked mobile make the phone tab bar, with Pansy in the middle.
// On the phone, Markets, Tools and Journal open from the Home blocks, and their pages light up Home.
const HOME_ON_PHONE = ["/markets", "/scanner", "/tools", "/budget", "/practice", "/journal", "/brokers", "/leaderboard"];

export const TAB_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, bloomIcon: "home", mobile: true, mobileAlso: HOME_ON_PHONE },
  { href: "/journey", label: "My Journey", icon: Map, bloomIcon: "my-journey", mobile: true },
  { href: "/markets", label: "Markets", icon: LineChart, also: ["/scanner"] },
  { href: "/tools", label: "Tools", icon: Wrench, also: ["/practice", "/budget", "/leaderboard"] },
  { href: "/ask-pansy", label: "Pansy", icon: Flower2, bloomIcon: "pansy", mobile: true },
  { href: "/lessons", label: "Learn", icon: GraduationCap, bloomIcon: "academy", mobile: true, also: ["/work-from-home", "/glossary", "/income-academy", "/lab"] },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/profile", label: "Profile", icon: UserRound, bloomIcon: "profile", mobile: true },
];

export const MOBILE_TAB_ITEMS = TAB_ITEMS.filter((t) => t.mobile);

export const HEADER_ITEMS: NavItem[] = [{ href: "/brokers", label: "Brokers" }];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isActiveTab(pathname: string, item: NavItem, mobile = false): boolean {
  const paths = [item.href, ...(item.also ?? []), ...(mobile ? (item.mobileAlso ?? []) : [])];
  return paths.some((h) => isActivePath(pathname, h));
}
