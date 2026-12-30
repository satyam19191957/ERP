
import { ShieldAlert } from "lucide-react";
import { Link } from "react-router";

import "./AccessDenied.css";

function AccessDenied() {
  return (
    <section className="access-denied-page">
      <div className="access-denied-panel">

        <div className="access-denied-icon">
          <ShieldAlert
            size={32}
            strokeWidth={1.7}
          />
        </div>

        <h1>Access denied</h1>

        <p>
          You do not have permission to access
          this page.
        </p>

        <p>
          Contact your administrator if you
          require access.
        </p>

        <Link
          to="/dashboard"
          className="access-denied-link"
        >
          Back to Workspace
        </Link>

      </div>
    </section>
  );
}

export default AccessDenied;