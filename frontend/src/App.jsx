import { useEffect, useState } from "react";
import {
  createDeployment,
  destroyDeployment,
  getDeployments,
  redeployDeployment,
} from "./api";
import DeployForm from "./DeployForm";
import DeploymentTable from "./DeploymentTable";
import FirewallEditor from "./FirewallEditor";

export default function App() {
  const [deployments, setDeployments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");

  async function refreshDeployments() {
    try {
      const list = await getDeployments();
      setDeployments(list);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refreshDeployments();
    const timer = setInterval(refreshDeployments, 4000);
    return () => clearInterval(timer);
  }, []);

  async function handleDeploy(payload) {
    setError("");
    try {
      const created = await createDeployment(payload);
      setSelectedId(created.id);
      await refreshDeployments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRedeploy(id) {
    setError("");
    try {
      await redeployDeployment(id);
      await refreshDeployments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDestroy(id) {
    setError("");
    try {
      await destroyDeployment(id);
      await refreshDeployments();
    } catch (err) {
      setError(err.message);
    }
  }

  const selectedDeployment = deployments.find((d) => d.id === selectedId) || null;

  return (
    <div className="container">
      <header className="page-header">
        <h1>Hybrid Cloud Deployment Platform</h1>
      </header>

      {error ? <div className="error-banner">{error}</div> : null}

      <DeployForm onDeploy={handleDeploy} />

      <DeploymentTable
        deployments={deployments}
        selectedId={selectedId}
        onSelectFirewall={(id) => setSelectedId(id)}
        onRedeploy={handleRedeploy}
        onDestroy={handleDestroy}
      />

      {selectedDeployment ? (
        <FirewallEditor
          deployment={selectedDeployment}
          onClose={() => setSelectedId(null)}
          onError={setError}
          onApplied={refreshDeployments}
        />
      ) : null}
    </div>
  );
}