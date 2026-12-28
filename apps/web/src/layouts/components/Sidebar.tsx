
import { NavLink } from "react-router";
import { CircleHelp } from "lucide-react";

import { navigationGroups } from "../../app/config/navigation";
import { useAuth } from "../../features/auth/hooks/useAuth";

function Sidebar() {
  const { can } = useAuth();

  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !item.permission ||
          can(item.permission)
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <aside className="sidebar">

      {/* Peldrow branding */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          P
        </div>

        <span className="sidebar-brand-name">
          peldrow
        </span>
      </div>

      {/* Main navigation */}
      <nav
        className="sidebar-nav"
        aria-label="Main navigation"
      >
        {visibleGroups.map((group) => (
          <div
            className="sidebar-group"
            key={group.title}
          >
            <div className="sidebar-label">
              {group.title}
            </div>

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `sidebar-link ${
                      isActive ? "active" : ""
                    }`
                  }
                >
                  <Icon
                    size={18}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar footer */}
      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-support"
          disabled
        >
          <CircleHelp
            size={18}
            strokeWidth={1.7}
          />

          <span>Help &amp; support</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;