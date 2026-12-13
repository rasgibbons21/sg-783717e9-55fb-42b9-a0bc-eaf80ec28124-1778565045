import { GraduationCap, Home, LineChart, NotebookPen, ScanSearch, UserRound, Wrench, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  /** Other paths that light up this tab. */
  also?: string[];
  /** Shown in the phone tab bar. */
  mobile?: boolean;
  /** Extra paths that light up this tab on the phone only. */
  mobileAlso?: string[];
}

// All seven show on wide screens. The five marked mobile make the phone tab bar;
// Scanner lights up Markets there, and Profile sits in the phone header.
export const TAB_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, mobile: true },
  { href: "/markets", label: "Markets", icon: LineChart, mobile: true, mobileAlso: ["/scanner"] },
  { href: "/scanner", label: "Scanner", icon: ScanSearch },
  { href: "/tools", label: "Tools", icon: Wrench, mobile: true, also: ["/practice", "/budget", "/ask-pansy", "/leaderboard"] },
  { href: "/lessons", label: "Academy", icon: GraduationCap, mobile: true, also: ["/work-from-home"] },
  { href: "/journal", label: "Journal", icon: NotebookPen, mobile: true },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export const MOBILE_TAB_ITEMS = TAB_ITEMS.filter((t) => t.mobile);

export const HEADER_ITEMS: NavItem[] = [{ href: "/brokers", label: "Brokers" }];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isActiveTab(pathname: string, item: NavItem, mobile = false): boolean {
  const paths = [item.href, ...(item.also ?? []), ...(mobile ? item.mobileAlso ?? [] : [])];
  return paths.some((h) => isActivePath(pathname, h));
}
