
import { useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../features/auth/hooks/useAuth";

type HeaderProps = {
  onLogout: () => void;
};

function Header({ onLogout }: HeaderProps) {
  const { user } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const companyName =
    user?.company.name || "Company";

  const userName =
    user?.name || "User";

  const userEmail =
    user?.email || "";

  const userRole =
    user?.role || "";

  const userInitials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isMenuOpen]);

  function handleSignOut() {
    setIsMenuOpen(false);
    onLogout();
  }

  return (
    <header className="dashboard-header">

      {/* Company information */}
      <div className="company-info">
        <div className="company-icon">
          <Building2 size={20} strokeWidth={1.8} />
        </div>

        <div className="company-details">
          <span className="company-name">
            {companyName}
          </span>

          <span className="company-label">
            Company workspace
          </span>
        </div>
      </div>

      {/* User information */}
      <div className="header-actions">
        <div
          className="profile-container"
          ref={menuRef}
        >
          <button
            ref={triggerRef}
            type="button"
            className="profile-trigger"
            aria-label="User profile"
            aria-expanded={isMenuOpen}
            aria-controls={
              isMenuOpen ? "user-dropdown" : undefined
            }
            onClick={() =>
              setIsMenuOpen((previous) => !previous)
            }
          >
            <div className="user-avatar">
              {userInitials}
            </div>

            <div className="user-details">
              <span className="user-name">
                {userName}
              </span>

              <span className="user-role">
                {userRole}
              </span>
            </div>

            <ChevronDown
              size={16}
              className={`profile-chevron ${
                isMenuOpen ? "open" : ""
              }`}
            />
          </button>

          {/* Profile dropdown */}
          {isMenuOpen && (
            <div
              className="profile-dropdown"
              id="user-dropdown"
            >
              <div className="dropdown-user-info">
                <strong>{userName}</strong>
                <span>{userEmail}</span>
              </div>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-signout"
                onClick={handleSignOut}
              >
                <LogOut size={17} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;