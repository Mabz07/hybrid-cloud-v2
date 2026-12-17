export default function DeploymentTable({
  deployments,
  selectedId,
  onSelectFirewall,
  onRedeploy,
  onDestroy,
}) {
  return (
    <section className="card">
      <h2>Deployments</h2>
      {deployments.length === 0 ? (
        <p className="muted">No deployments yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Repository</th>
                <th>Type</th>
                <th>Target</th>
                <th>Port</th>
                <th>Status</th>
                <th>App Link</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deployments.map((dep) => {
                const target =
                  dep.deploy_type === "private"
                    ? "VirtualBox VM"
                    : (dep.cloud || "").toUpperCase();
                const isSelected = dep.id === selectedId;

                return (
                  <tr key={dep.id} className={isSelected ? "row-selected" : ""}>
                    <td>#{dep.id}</td>
                    <td className="repo-cell">
                      <div>{dep.repo_url}</div>
                      {dep.branch ? <small className="muted">branch: {dep.branch}</small> : null}
                    </td>
                    <td>{dep.deploy_type}</td>
                    <td>{target}</td>
                    <td>{dep.app_port}</td>
                    <td>
                      <span className={"badge badge-" + dep.status.toLowerCase()}>
                        {dep.status}
                      </span>
                    </td>
                    <td>
                      {dep.url && dep.status === "SUCCESS" ? (
                        <a
                          href={dep.url}
                          target="_blank"
                          rel="noreferrer"
                          className="open-link"
                        >
                          Open
                        </a>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn"
                          onClick={() => onSelectFirewall(dep.id)}
                        >
                          Firewall
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => onRedeploy(dep.id)}
                        >
                          Redeploy
                        </button>
                        {dep.deploy_type === "public" ? (
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => onDestroy(dep.id)}
                          >
                            Destroy
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}