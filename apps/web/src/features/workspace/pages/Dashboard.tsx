
import {
  Building2,
  Users,
  Truck,
  Percent,
  ArrowLeftRight,
} from "lucide-react";

import WorkspaceCard from "../components/WorkspaceCard";
import "../styles/Workspace.css";

const workspaceModules = [
  {
    title: "Company",
    description: "Company identity and fiscal settings",
    path: "/company",
    icon: Building2,
  },
  {
    title: "Customers",
    description: "Customer master records",
    path: "/customers",
    icon: Users,
  },
  {
    title: "Vendors",
    description: "Vendor master records",
    path: "/vendors",
    icon: Truck,
  },
  {
    title: "Taxes",
    description: "Tax codes and account mapping",
    path: "/taxes",
    icon: Percent,
  },
  {
    title: "Currencies",
    description: "Currency and exchange rate setup",
    path: "/currencies",
    icon: ArrowLeftRight,
  },
];

function Dashboard() {
  return (
    <section className="workspace-page">
      <div className="workspace-heading">
        <h1>Workspace</h1>
        <p>
          Welcome, Alex. Choose a section to manage your
          company records.
        </p>
      </div>

      <div className="workspace-panel">
        <div className="workspace-panel-heading">
          <h2>Your workspace</h2>
          <p>Set up the foundation of your business.</p>
        </div>

        <div className="workspace-grid">
          {workspaceModules.map((module) => (
            <WorkspaceCard
              key={module.path}
              title={module.title}
              description={module.description}
              path={module.path}
              icon={module.icon}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Dashboard;