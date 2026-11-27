import { Globe, Mail } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaDribbble,
  FaGithub,
  FaInstagram,
  FaKaggle,
  FaLinkedin,
  FaMedium,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { SiCodeforces, SiLeetcode } from "react-icons/si";
import type { SocialPlatform } from "@/lib/schema";

const ICONS: Record<SocialPlatform, IconType | typeof Globe> = {
  github: FaGithub,
  linkedin: FaLinkedin,
  x: FaXTwitter,
  instagram: FaInstagram,
  youtube: FaYoutube,
  leetcode: SiLeetcode,
  codeforces: SiCodeforces,
  kaggle: FaKaggle,
  medium: FaMedium,
  dribbble: FaDribbble,
  website: Globe,
  email: Mail,
};

export const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  x: "X (Twitter)",
  instagram: "Instagram",
  youtube: "YouTube",
  leetcode: "LeetCode",
  codeforces: "Codeforces",
  kaggle: "Kaggle",
  medium: "Medium",
  dribbble: "Dribbble",
  website: "Website",
  email: "Email",
};

export function SocialIcon({ platform, className }: { platform: SocialPlatform; className?: string }) {
  const Icon = ICONS[platform] ?? Globe;
  return <Icon className={className} aria-hidden />;
}

export function socialHref(platform: SocialPlatform, url: string) {
  if (platform === "email" && !url.startsWith("mailto:")) return `mailto:${url}`;
  return url;
}
