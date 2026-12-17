const API_BASE = "http://localhost:8000/api";

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(API_BASE + path, { ...options, headers });
  } catch {
    throw new Error("Cannot reach backend at http://localhost:8000. Make sure FastAPI is running.");
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    let message = "Request failed (" + response.status + ")";
    if (data && Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => {
          const field = Array.isArray(item.loc) ? item.loc.slice(1).join(".") : "";
          return field ? field + ": " + item.msg : item.msg;
        })
        .join("; ");
    } else if (data && typeof data.detail === "string") {
      message = data.detail;
    }
    throw new Error(message);
  }

  return data;
}

export function getDeployments() {
  return request("/deployments");
}

export function getDeployment(id) {
  return request("/deployments/" + id);
}

export function createDeployment(payload) {
  return request("/deployments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function redeployDeployment(id) {
  return request("/deployments/" + id + "/redeploy", {
    method: "POST",
  });
}

export function destroyDeployment(id) {
  return request("/deployments/" + id + "/destroy", {
    method: "POST",
  });
}

export function getFirewallRules(deploymentId) {
  return request("/deployments/" + deploymentId + "/firewall");
}

export function addFirewallRule(deploymentId, payload) {
  return request("/deployments/" + deploymentId + "/firewall", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateFirewallRule(ruleId, payload) {
  return request("/firewall/" + ruleId, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteFirewallRule(ruleId) {
  return request("/firewall/" + ruleId, {
    method: "DELETE",
  });
}