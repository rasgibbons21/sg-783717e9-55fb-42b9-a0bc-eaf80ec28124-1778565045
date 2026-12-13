import { BookOpen, Home, MessageCircleHeart, Sprout, Wallet, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
}

export const TAB_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/lessons", label: "Lessons", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: Sprout },
  { href: "/budget", label: "Budget", icon: Wallet },
  { href: "/ask-pansy", label: "Pansy", icon: MessageCircleHeart },
];

export const HEADER_ITEMS: NavItem[] = [
  { href: "/work-from-home", label: "Work from home" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/brokers", label: "Brokers" },
  { href: "/profile", label: "Profile" },
];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
