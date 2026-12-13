import { Flower2, GraduationCap, Home, LineChart, NotebookPen, ScanSearch, UserRound, Wrench, type LucideIcon } from "lucide-react";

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

// All eight show on wide screens. The five marked mobile make the phone tab bar, with Pansy
// in the middle; Scanner lights up Markets there. Tools and Academy open from the Home blocks.
export const TAB_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, mobile: true },
  { href: "/markets", label: "Markets", icon: LineChart, mobile: true, mobileAlso: ["/scanner"] },
  { href: "/scanner", label: "Scanner", icon: ScanSearch },
  { href: "/tools", label: "Tools", icon: Wrench, also: ["/practice", "/budget", "/leaderboard"] },
  { href: "/ask-pansy", label: "Pansy", icon: Flower2, mobile: true },
  { href: "/lessons", label: "Academy", icon: GraduationCap, also: ["/work-from-home"] },
  { href: "/journal", label: "Journal", icon: NotebookPen, mobile: true },
  { href: "/profile", label: "Profile", icon: UserRound, mobile: true },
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
