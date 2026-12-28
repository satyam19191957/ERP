
import { useState, useRef, useEffect } from "react";

import {
  Building2,
  ChevronDown,
  LogOut,
} from "lucide-react";

type HeaderProps = {
  onLogout: () => void;
};

function Header({ onLogout }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Temporary user and company details
  const user = {
    name: "Alex Morgan",
    email: "alex@example.com",
    role: "Administrator",
    initials: "AM",
  };

  const company = {
    name: "Peldrow Demo Ltd.",
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isMenuOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    }

    // Close dropdown when pressing Escape
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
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

      {/* Left section: Company information */}
      <div className="company-info">

        <div className="company-icon">
          <Building2 size={20} strokeWidth={1.8} />
        </div>

        <div className="company-details">
          <strong className="company-name">
            {company.name}
          </strong>

          <span className="company-label">
            Company workspace
          </span>
        </div>

      </div>

      {/* Right section: User profile */}
      <div className="header-actions">

        <div
          className="profile-container"
          ref={menuRef}
        >

          <button
            ref={triggerRef}
            type="button"
            className="profile-trigger"
            aria-expanded={isMenuOpen}
            aria-controls={
              isMenuOpen ? "user-dropdown" : undefined
            }
            onClick={() =>
              setIsMenuOpen((previous) => !previous)
            }
          >

            <div className="user-avatar">
              {user.initials}
            </div>

            <div className="user-details">
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>

            <ChevronDown
              size={16}
              className={
                isMenuOpen
                  ? "profile-chevron open"
                  : "profile-chevron"
              }
            />

          </button>

          {/* User dropdown */}
          {isMenuOpen && (
            <div
              className="profile-dropdown"
              id="user-dropdown"
            >

              <div className="dropdown-user-info">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-signout"
                onClick={handleSignOut}
              >
                <LogOut size={17} strokeWidth={1.8} />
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
