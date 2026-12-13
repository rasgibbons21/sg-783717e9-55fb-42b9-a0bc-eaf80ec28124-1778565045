import { GraduationCap, Home, NotebookPen, UserRound, Wrench, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  /** Other paths that light up this tab. */
  also?: string[];
}

// Markets and Scanner join these tabs once they have live data behind them.
export const TAB_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/lessons", label: "Academy", icon: GraduationCap, also: ["/work-from-home"] },
  { href: "/tools", label: "Tools", icon: Wrench, also: ["/practice", "/budget", "/ask-pansy", "/leaderboard"] },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export const HEADER_ITEMS: NavItem[] = [{ href: "/brokers", label: "Brokers" }];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isActiveTab(pathname: string, item: NavItem): boolean {
  return [item.href, ...(item.also ?? [])].some((href) => isActivePath(pathname, href));
}
