"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  ActionIcon,
  Box,
  Flex,
  Image,
  Text,
  Tooltip,
} from "@mantine/core";
import { useThemeStore } from "@/store/theme-store";
import { useAuthStore } from "@/store/auth-store";
import { useRBAC } from "@/hooks/useRBAC";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import {
  IoAnalyticsOutline,
} from "react-icons/io5";
import { IoMdContacts } from "react-icons/io";
import { SlOrganization } from "react-icons/sl";
import { LuLayoutTemplate } from "react-icons/lu";
import {
  TbBrandCampaignmonitor,
  TbListDetails,
  TbTemplate,
} from "react-icons/tb";
import { TfiCheckBox } from "react-icons/tfi";
import {
  FaRegEnvelope,
  FaUsersGear,
  FaList,
  FaCodeBranch,
  FaUserPlus,
  FaUserTie,
  FaUserShield,
} from "react-icons/fa6";
import { MdKeyboardArrowRight, MdOutlineSpaceDashboard } from "react-icons/md";
import {
  RiCalendarScheduleLine,
  RiCheckboxMultipleLine,
  RiDraftLine,
  RiUserStarFill,
} from "react-icons/ri";
import { AiOutlineLogout } from "react-icons/ai";
import { BsServer, BsClipboardData } from "react-icons/bs";

// --- Types ---
interface LinkItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  links?: LinkItem[];
  disabled?: boolean;
}

interface Category {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  links?: LinkItem[];
  disabled?: boolean;
}

// --- Props ---
interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
}

const ICON_SIZE = 18;
const CAT_ICON_SIZE = 22;

export default function Sidebar({
  isCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}: SidebarProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isEffectivelyCollapsed = isMobileOpen ? false : isCollapsed && !isHovered;
  const { layout, setLayout } = useThemeStore();
  const colorScheme = useThemeStore((s) => s.colorScheme);
  const isDark = colorScheme === "dark";
  const { logout, user, roles } = useAuthStore();
  const { hasRole } = useRBAC();

  const categories: Category[] = [
    {
      label: "Dashboard",
      icon: <IoAnalyticsOutline size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "Mail Dashboard",
          href: "/dashboard/mail-dashboard",
          icon: <MdOutlineSpaceDashboard size={ICON_SIZE} />,
        },
      ],
    },
    {
      label: "Companies",
      icon: <SlOrganization size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "Company List",
          href: "/dashboard/companies/company-list",
          icon: <FaList size={ICON_SIZE} />,
          disabled: !hasRole(["Super Admin"]),
        },
        {
          label: "Branches",
          href: "/dashboard/companies/branches",
          icon: <FaCodeBranch size={ICON_SIZE} />,
        },
        {
          label: "Departments",
          href: "/dashboard/companies/departments",
          icon: <RiCheckboxMultipleLine size={ICON_SIZE} />,
        },
        {
          label: "Designations",
          href: "/dashboard/companies/designations",
          icon: <RiUserStarFill size={ICON_SIZE} />,
        },
      ],
    },
    {
      label: "Contacts",
      icon: <IoMdContacts size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "Contact List",
          href: "/dashboard/contacts/contact-list",
          icon: <FaList size={ICON_SIZE} />,
        },
        {
          label: "Contact Groups",
          href: "/dashboard/contacts/contact-groups",
          icon: <FaCodeBranch size={ICON_SIZE} />,
        },
      ],
    },
    {
      label: "Templates",
      icon: <LuLayoutTemplate size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "Template List",
          href: "/dashboard/templates/template-list",
          icon: <TbTemplate size={ICON_SIZE} />,
        },
      ],
    },
    {
      label: "Campaign",
      icon: <TbBrandCampaignmonitor size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "All Campaigns",
          href: "/dashboard/campaign/all-campaigns",
          icon: <TbListDetails size={ICON_SIZE} />,
        },
        {
          label: "Draft",
          href: "/dashboard/campaign/draft",
          icon: <RiDraftLine size={ICON_SIZE} />,
        },
        {
          label: "Scheduled",
          href: "/dashboard/campaign/scheduled",
          icon: <RiCalendarScheduleLine size={ICON_SIZE} />,
        },
        {
          label: "Completed",
          href: "/dashboard/campaign/completed",
          icon: <TfiCheckBox size={ICON_SIZE} />,
        },
      ],
    },
    {
      label: "Email",
      icon: <FaRegEnvelope size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "Email List",
          href: "/dashboard/email/email-list",
          icon: <FaList size={ICON_SIZE} />,
        },
      ],
    },
    {
      label: "User Management",
      icon: <FaUsersGear size={20} />,
      links: [
        {
          label: "User Create & Role Assign",
          href: "/dashboard/user-management",
          icon: <FaUserPlus size={ICON_SIZE} />,
        },
        {
          label: "Role Management",
          href: "/dashboard/role-management",
          icon: <FaUserTie size={ICON_SIZE} />,
          disabled: !hasRole(["Super Admin"]),
        },
        {
          label: "Role Permissions",
          href: "/dashboard/role-permissions",
          icon: <FaUserShield size={ICON_SIZE} />,
          disabled: !hasRole(["Super Admin"]),
        },
      ],
    },
    {
      label: "System",
      icon: <BsServer size={CAT_ICON_SIZE} />,
      links: [
        {
          label: "Database Backups",
          href: "/dashboard/backups",
          icon: <BsServer size={ICON_SIZE} />,
        },
        {
          label: "Activity Logs",
          href: "/dashboard/activity-logs",
          icon: <BsClipboardData size={ICON_SIZE} />,
        },
      ],
    },
  ];

  return (
    <aside
      onMouseEnter={() => isCollapsed && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: isMobileOpen ? 280 : isEffectivelyCollapsed ? 80 : 280,
      }}
      className={`
        h-screen flex flex-col
        transition-[width,transform] duration-300 ease-in-out
        lg:relative fixed z-40 top-0 left-0
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        ${isDark ? "bg-[#1a1d29]" : "bg-white"}
        ${isHovered && isCollapsed ? "shadow-2xl ring-1 ring-black/5" : "shadow-[0_0_20px_rgba(0,0,0,0.08)]"}
        border-r ${isDark ? "border-gray-800/60" : "border-gray-200"}
      `}
    >
      {/* Toggle Button */}
      <div className="hidden md:flex absolute top-5 -right-3 z-50">
        <ActionIcon
          onClick={() => setLayout(layout === "collapsed" ? "vertical" : "collapsed")}
          variant="filled"
          radius="xl"
          size="sm"
          style={{
            backgroundColor: "var(--primary)",
            border: `2px solid ${isDark ? "#1a1d29" : "#fff"}`,
            color: "#fff",
          }}
        >
          {isCollapsed ? (
            <IconChevronRight size={16} stroke={3} />
          ) : (
            <IconChevronLeft size={16} stroke={3} />
          )}
        </ActionIcon>
      </div>

      {/* Logo */}
      <Flex
        className={`
          px-4 py-4 shrink-0 items-center
          transition-all duration-300
          ${isEffectivelyCollapsed ? "justify-center" : "justify-start"}
          border-b ${isDark ? "border-gray-800/60" : "border-gray-100"}
        `}
      >
        <Box
          className="overflow-hidden transition-all duration-300 flex items-center"
          style={{ width: isEffectivelyCollapsed ? 40 : 180 }}
        >
          {isEffectivelyCollapsed ? (
            <Link href="/dashboard/mail-dashboard" aria-label="Dashboard">
              <Image
                src="/images/email_logo.png"
                alt="Logo"
                h={36}
                w={36}
                fit="contain"
              />
            </Link>
          ) : (
            <Link href="/dashboard/mail-dashboard" aria-label="Dashboard">
              <Image
                src="/images/mail-logo.png"
                alt="Logo"
                fit="contain"
                h={40}
                w="100%"
              />
            </Link>
          )}
        </Box>
      </Flex>

      {/* Navigation */}
      <NavSection
        categories={categories}
        isCollapsed={isEffectivelyCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isDark={isDark}
      />

      {/* User Footer */}
      <div
        className={`
          shrink-0 border-t
          ${isDark ? "border-gray-800/60" : "border-gray-100"}
          ${isEffectivelyCollapsed ? "px-2 py-3" : "p-3"}
        `}
      >
        {isEffectivelyCollapsed ? (
          <Tooltip label={user?.name || "User"} position="right">
            <Box
              className="flex items-center justify-center cursor-pointer"
              onClick={() => logout()}
            >
              <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                <AiOutlineLogout size={18} className="text-red-500" />
              </div>
            </Box>
          </Tooltip>
        ) : (
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[var(--primary)] to-purple-600 flex items-center justify-center shrink-0">
              <Text size="sm" fw={700} c="white">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </div>
            <div className="flex-1 min-w-0">
              <Text size="sm" fw={600} truncate className={isDark ? "text-gray-100" : "text-gray-800"}>
                {user?.name || "User"}
              </Text>
              <Text size="xs" truncate className={isDark ? "text-gray-500" : "text-gray-400"}>
                {roles?.join(", ") || "Staff"}
              </Text>
            </div>
            <Tooltip label="Logout">
              <Box
                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer transition-colors shrink-0"
                onClick={() => logout()}
              >
                <AiOutlineLogout size={16} className="text-red-400" />
              </Box>
            </Tooltip>
          </div>
        )}
      </div>
    </aside>
  );
}

// --- Navigation Section ---
function NavSection({
  categories,
  isCollapsed,
  isMobileOpen,
  setIsMobileOpen,
  isDark,
}: {
  categories: Category[];
  isCollapsed: boolean;
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
  isDark: boolean;
}) {
  const pathName = usePathname();
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const active: Record<string, boolean> = {};
    categories.forEach((cat) => {
      const isActive = cat.links?.some(
        (l) => l.href && pathName.startsWith(l.href)
      );
      if (isActive) active[cat.label] = true;
    });
    setOpenMap((prev) => ({ ...prev, ...active }));
  }, [pathName, categories]);

  const toggleOpen = useCallback(
    (label: string) => {
      if (!isCollapsed) {
        setOpenMap((prev) => ({ ...prev, [label]: !prev[label] }));
      }
    },
    [isCollapsed]
  );

  const closeMobile = useCallback(() => {
    if (isMobileOpen) setIsMobileOpen(false);
  }, [isMobileOpen, setIsMobileOpen]);

  return (
    <Box className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin px-2 py-3">
      {categories
        .filter((c) => !c.disabled)
        .map((category) => {
          const open = isCollapsed ? false : openMap[category.label];
          const hasSubLinks =
            category.links && category.links.length > 0;

          if (!hasSubLinks && category.href) {
            return (
              <SidebarLink
                key={category.label}
                label={category.label}
                href={category.href}
                icon={category.icon}
                isCollapsed={isCollapsed}
                isDark={isDark}
                onClick={closeMobile}
                isTopLevel
              />
            );
          }

          return (
            <div key={category.label} className="mb-1">
              {/* Category Header */}
              <button
                onClick={() => toggleOpen(category.label)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2 rounded-lg
                  transition-all duration-200 select-none
                  ${
                    isCollapsed
                      ? "justify-center"
                      : "justify-between"
                  }
                  ${
                    isDark
                      ? "hover:bg-gray-800/50"
                      : "hover:bg-gray-100"
                  }
                `}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {category.icon}
                  </span>
                  {!isCollapsed && (
                    <Text
                      size="xs"
                      fw={600}
                      tt="uppercase"
                      className={`tracking-wider ${
                        isDark ? "text-gray-400" : "text-gray-400"
                      }`}
                    >
                      {category.label}
                    </Text>
                  )}
                </div>
                {!isCollapsed && (
                  <MdKeyboardArrowRight
                    size={16}
                    className={`shrink-0 transition-transform duration-200 ${
                      open ? "rotate-90" : ""
                    } ${isDark ? "text-gray-600" : "text-gray-300"}`}
                  />
                )}
              </button>

              {/* Sub-links */}
              <div
                className={`
                  overflow-hidden transition-all duration-300 ease-in-out
                  ${open && !isCollapsed ? "max-h-[500px] opacity-100 mt-0.5" : "max-h-0 opacity-0"}
                `}
              >
                <div className={`${isCollapsed ? "" : "ml-2"} space-y-0.5`}>
                  {category.links
                    ?.filter((l) => !l.disabled)
                    .map((link) => (
                      <SidebarLink
                        key={link.label + (link.href || "")}
                        {...link}
                        isCollapsed={isCollapsed}
                        isDark={isDark}
                        onClick={closeMobile}
                      />
                    ))}
                </div>
              </div>
            </div>
          );
        })}
    </Box>
  );
}

// --- Sidebar Link ---
function SidebarLink({
  label,
  href,
  icon,
  isCollapsed,
  isDark,
  isTopLevel,
  onClick,
}: {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  isCollapsed: boolean;
  isDark: boolean;
  isTopLevel?: boolean;
  onClick?: () => void;
}) {
  const pathName = usePathname();
  const isActive =
    !!href && (pathName === href || pathName.startsWith(href + "/"));

  const linkContent = (
    <Link
      href={href || "#"}
      onClick={onClick}
      className={`
        relative flex items-center gap-3 rounded-lg
        transition-all duration-200
        ${isCollapsed ? "justify-center px-0 py-2 mx-auto w-10" : "px-3 py-2"}
        ${isTopLevel ? "text-sm font-medium" : "text-sm"}
        ${
          isActive
            ? isDark
              ? "bg-[var(--primary)]/15 text-[var(--primary)] font-medium"
              : "bg-[var(--primary)]/10 text-[var(--primary)] font-medium"
            : isDark
              ? "text-gray-300 hover:text-gray-100 hover:bg-gray-800/50"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        }
      `}
    >
      {/* Active indicator */}
      {isActive && (
        <span
          className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[var(--primary)] ${
            isCollapsed ? "hidden" : ""
          }`}
        />
      )}
      <span className="shrink-0">{icon}</span>
      {!isCollapsed && (
        <span className="truncate">{label}</span>
      )}
    </Link>
  );

  if (isCollapsed) {
    return (
      <Tooltip label={label} position="right" offset={12}>
        {linkContent}
      </Tooltip>
    );
  }

  return linkContent;
}
