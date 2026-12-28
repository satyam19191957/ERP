import WorkspaceCard from "../components/WorkspaceCard";
import { navigationGroups } from "../../../app/config/navigation";

import { House } from "lucide-react";

import { useAuth } from "../../auth/hooks/useAuth";
import PageHeader from "../../../shared/components/PageHeader/PageHeader";
import Input from "../../../shared/components/Input/Input";
import Select from "../../../shared/components/Select/Select";

import "../styles/Workspace.css";

function Dashboard() {
  const { user, can } = useAuth();

  const firstName = user?.name.split(" ")[0];

  return (
    <section className="workspace-page">

      <PageHeader title="Workspace" />

      <div className="workspace-welcome">
        <div className="workspace-welcome-icon">
          <House
            size={26}
            strokeWidth={1.8}
          />
        </div>

        <h2>
          {firstName
            ? `Welcome, ${firstName}`
            : "Welcome to Peldrow"}
        </h2>

        <p>
          Welcome to your Peldrow ERP workspace.
        </p>

        <p>
          Choose a module to get started.
        </p>
      </div>
      <div className="workspace-grid">
        {navigationGroups.flatMap(group => group.items
          .filter(item => item.path !== "/dashboard" && (!item.permission || can(item.permission)))
          .map(item => (
            <WorkspaceCard key={item.path} title={item.label} icon={item.icon}
              path={item.path} description={group.title} />
          )))}
      </div>
    </section>
    
  );

<div
  style={{
    maxWidth: "420px",
    display: "grid",
    gap: "20px",
    marginTop: "24px",
  }}
>
  <Input
    label="Legal name"
    placeholder="Enter legal name"
    required
  />

  <Input
    label="Email address"
    type="email"
    placeholder="Enter email address"
    helperText="Enter your work email."
  />

  <Input
    label="Customer name"
    placeholder="Enter customer name"
    error="Customer name is required."
    required
  />

  <Input
    label="Read-only field"
    value="Peldrow Demo Ltd."
    readOnly
  />

  <Input
    label="Disabled field"
    value="Unavailable"
    disabled
  />

  <Select
    label="Base currency"
    placeholder="Select currency"
    defaultValue=""
    required
    options={[
      { label: "USD - US Dollar", value: "USD" },
      { label: "INR - Indian Rupee", value: "INR" },
      { label: "EUR - Euro", value: "EUR" },
    ]}
  />
</div>

}

export default Dashboard;