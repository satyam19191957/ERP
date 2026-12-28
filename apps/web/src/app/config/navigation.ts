
import {
  House,
  Building2,
  Users,
  Truck,
  Percent,
  ArrowLeftRight,
  BookOpen,
  NotebookPen,
  Scale,
  CalendarDays,
  Package,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { Permission } from "../../features/auth/types/auth.types";

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  permission?: Permission;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

export const navigationGroups: NavigationGroup[] = [
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Workspace",
        path: "/dashboard",
        icon: House,
      },
      {
        label: "Company",
        path: "/company",
        icon: Building2,
      },
      {
        label: "Customers",
        path: "/customers",
        icon: Users,
      },
      {
        label: "Vendors",
        path: "/vendors",
        icon: Truck,
      },
      {
        label: "Taxes",
        path: "/taxes",
        icon: Percent,
      },
      {
        label: "Currencies",
        path: "/currencies",
        icon: ArrowLeftRight,
      },
    ],
  },

  {
    title: "FINANCE",
    items: [
      {
        label: "Accounts",
        path: "/accounts",
        icon: BookOpen,
      },
      {
        label: "Journals",
        path: "/journals",
        icon: NotebookPen,
      },
      {
        label: "Trial balance",
        path: "/trial-balance",
        icon: Scale,
      },
      {
        label: "Periods",
        path: "/periods",
        icon: CalendarDays,
      },
    ],
  },

  {
    title: "CATALOG",
    items: [
      {
        label: "Products",
        path: "/products",
        icon: Package,
      },
    ],
  },
];