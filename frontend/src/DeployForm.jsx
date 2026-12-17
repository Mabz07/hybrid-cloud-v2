import { useState } from "react";

export default function DeployForm({ onDeploy }) {
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("");
  const [deployType, setDeployType] = useState("private");
  const [cloud, setCloud] = useState("aws");
  const [appPort, setAppPort] = useState("3000");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        repo_url: repoUrl.trim(),
        branch: branch.trim(),
        deploy_type: deployType,
        app_port: Number(appPort),
      };
      if (deployType === "private") {
        payload.private_target = "vm";
      } else {
        payload.cloud = cloud;
      }
      await onDeploy(payload);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>New Deployment</h2>
      <form onSubmit={handleSubmit} className="deploy-form">
        <label className="field field-wide">
          <span>Git Repository URL (HTTPS)</span>
          <input
            type="text"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="Leave empty for default Node.js sample app"
          />
        </label>

        <label className="field">
          <span>Branch</span>
          <input
            type="text"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="Empty = repo default branch"
          />
        </label>

        <label className="field">
          <span>Deployment Type</span>
          <select
            value={deployType}
            onChange={(e) => setDeployType(e.target.value)}
          >
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
        </label>

        {deployType === "private" ? (
          <label className="field">
            <span>Private Target</span>
            <select value="vm" disabled>
              <option value="vm">Oracle VirtualBox VM</option>
            </select>
          </label>
        ) : (
          <label className="field">
            <span>Cloud Provider</span>
            <select value={cloud} onChange={(e) => setCloud(e.target.value)}>
              <option value="aws">AWS</option>
              <option value="azure">Azure</option>
            </select>
          </label>
        )}

        <label className="field">
          <span>App Port</span>
          <input
            type="number"
            min="1"
            max="65535"
            required
            value={appPort}
            onChange={(e) => setAppPort(e.target.value)}
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Deploying..." : "Deploy"}
          </button>
        </div>
      </form>
    </section>
  );
}