
import { NavLink } from "react-router";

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
  CircleHelp,
} from "lucide-react";

const navigationGroups = [
  {
    title: "WORKSPACE",
    items: [
      {
        name: "Workspace",
        path: "/dashboard",
        icon: House,
      },
      {
        name: "Company",
        path: "/company",
        icon: Building2,
      },
      {
        name: "Customers",
        path: "/customers",
        icon: Users,
      },
      {
        name: "Vendors",
        path: "/vendors",
        icon: Truck,
      },
      {
        name: "Taxes",
        path: "/taxes",
        icon: Percent,
      },
      {
        name: "Currencies",
        path: "/currencies",
        icon: ArrowLeftRight,
      },
    ],
  },
  {
    title: "FINANCE",
    items: [
      {
        name: "Accounts",
        path: "/accounts",
        icon: BookOpen,
      },
      {
        name: "Journals",
        path: "/journals",
        icon: NotebookPen,
      },
      {
        name: "Trial balance",
        path: "/trial-balance",
        icon: Scale,
      },
      {
        name: "Periods",
        path: "/periods",
        icon: CalendarDays,
      },
    ],
  },
  {
    title: "CATALOG",
    items: [
      {
        name: "Products",
        path: "/products",
        icon: Package,
      },
    ],
  },
];

function Sidebar() {
  return (
    <aside className="sidebar">

      {/* Peldrow branding */}
      <div className="sidebar-brand">
        <span className="sidebar-logo">P</span>
        <span className="sidebar-brand-name">
          peldrow
        </span>
      </div>

      {/* Navigation groups */}
      <nav
        className="sidebar-nav"
        aria-label="Main navigation"
      >
        {navigationGroups.map((group) => (
          <div
            className="sidebar-group"
            key={group.title}
          >
            <p className="sidebar-label">
              {group.title}
            </p>

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    isActive
                      ? "sidebar-link active"
                      : "sidebar-link"
                  }
                >
                  <Icon size={18} strokeWidth={1.7} />

                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom support section */}
      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-support"
          disabled
          title="Support is not connected yet"
        >
          <CircleHelp size={18} strokeWidth={1.7} />
          <span>Help & support</span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
