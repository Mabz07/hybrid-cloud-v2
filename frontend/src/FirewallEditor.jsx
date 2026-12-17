import { useEffect, useState } from "react";
import {
  addFirewallRule,
  deleteFirewallRule,
  getFirewallRules,
  redeployDeployment,
  updateFirewallRule,
} from "./api";

export default function FirewallEditor({ deployment, onClose, onError, onApplied }) {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);

  const [newProtocol, setNewProtocol] = useState("tcp");
  const [newPort, setNewPort] = useState(String(deployment.app_port));
  const [newCidr, setNewCidr] = useState("0.0.0.0/0");

  const [editingId, setEditingId] = useState(null);
  const [editProtocol, setEditProtocol] = useState("tcp");
  const [editPort, setEditPort] = useState("");
  const [editCidr, setEditCidr] = useState("");

  async function loadRules() {
    setLoading(true);
    try {
      const list = await getFirewallRules(deployment.id);
      setRules(list);
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setEditingId(null);
    setNewPort(String(deployment.app_port));
    loadRules();
  }, [deployment.id]);

  async function handleAdd(event) {
    event.preventDefault();
    onError("");
    try {
      await addFirewallRule(deployment.id, {
        protocol: newProtocol,
        port: Number(newPort),
        cidr: newCidr.trim(),
      });
      await loadRules();
    } catch (err) {
      onError(err.message);
    }
  }

  function startEdit(rule) {
    setEditingId(rule.id);
    setEditProtocol(rule.protocol);
    setEditPort(String(rule.port));
    setEditCidr(rule.cidr);
  }

  async function handleSaveEdit(ruleId) {
    onError("");
    try {
      await updateFirewallRule(ruleId, {
        protocol: editProtocol,
        port: Number(editPort),
        cidr: editCidr.trim(),
      });
      setEditingId(null);
      await loadRules();
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleDelete(ruleId) {
    onError("");
    try {
      await deleteFirewallRule(ruleId);
      if (editingId === ruleId) {
        setEditingId(null);
      }
      await loadRules();
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleApply() {
    onError("");
    setApplying(true);
    try {
      await redeployDeployment(deployment.id);
      await onApplied();
    } catch (err) {
      onError(err.message);
    } finally {
      setApplying(false);
    }
  }

  return (
    <section className="card">
      <div className="panel-header">
        <div>
          <h2>Firewall Rules - Deployment #{deployment.id}</h2>
          <p className="muted">
            Policy: default deny incoming (port 22 SSH stays open). Click Apply (redeploy) to push changes.
          </p>
        </div>
        <div className="action-group">
          <button
            type="button"
            className="btn btn-primary"
            disabled={applying}
            onClick={handleApply}
          >
            {applying ? "Applying..." : "Apply (redeploy)"}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading rules...</p>
      ) : rules.length === 0 ? (
        <p className="muted">No rules configured.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Protocol</th>
                <th>Port</th>
                <th>Allowed Source CIDR</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) =>
                editingId === rule.id ? (
                  <tr key={rule.id}>
                    <td>
                      <select
                        value={editProtocol}
                        onChange={(e) => setEditProtocol(e.target.value)}
                      >
                        <option value="tcp">tcp</option>
                        <option value="udp">udp</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        max="65535"
                        value={editPort}
                        onChange={(e) => setEditPort(e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={editCidr}
                        onChange={(e) => setEditCidr(e.target.value)}
                      />
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => handleSaveEdit(rule.id)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={rule.id}>
                    <td>{rule.protocol}</td>
                    <td>{rule.port}</td>
                    <td>{rule.cidr}</td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn"
                          onClick={() => startEdit(rule)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => handleDelete(rule.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      <form onSubmit={handleAdd} className="rule-form">
        <label className="field">
          <span>Protocol</span>
          <select
            value={newProtocol}
            onChange={(e) => setNewProtocol(e.target.value)}
          >
            <option value="tcp">tcp</option>
            <option value="udp">udp</option>
          </select>
        </label>

        <label className="field">
          <span>Port</span>
          <input
            type="number"
            min="1"
            max="65535"
            required
            value={newPort}
            onChange={(e) => setNewPort(e.target.value)}
          />
        </label>

        <label className="field">
          <span>Source CIDR</span>
          <input
            type="text"
            required
            value={newCidr}
            onChange={(e) => setNewCidr(e.target.value)}
            placeholder="0.0.0.0/0"
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn">
            Add Rule
          </button>
        </div>
      </form>
    </section>
  );
}