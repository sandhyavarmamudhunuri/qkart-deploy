#!/usr/bin/env bash
set -euo pipefail


PROJECT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
METADATA_FILE="/var/lib/crio/crio_workspace.json"

# Optional metadata path for local testing.
if [ "$#" -gt 0 ]; then
  METADATA_FILE="$1"
fi

node - "$PROJECT_DIR" "$METADATA_FILE" <<'NODE'
const fs = require("fs");
const path = require("path");
const { isIP } = require("net");
const { execFileSync } = require("child_process");

const [projectDir, metadataFile] = process.argv.slice(2);

try {
  let metadata = {};
  try {
    metadata = JSON.parse(fs.readFileSync(metadataFile, "utf8")) || {};
  } catch (_) {
    // Missing or malformed metadata follows the legacy path.
  }

  const workspaceType = metadata.workspace_type;

  let host = "";
  try {
    const value = typeof metadata.workspace_host === "string"
      ? metadata.workspace_host.trim()
      : "";

    // Accept a plain URL or a Markdown link copied into the metadata.
    const markdownLink = value.match(
      /^\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/
    );
    const address = markdownLink ? markdownLink[1] : value;

    if (address) {
      const workspaceUrl = new URL(
        address.includes("://") ? address : "https://" + address
      );

      if (
        workspaceUrl.protocol === "https:" ||
        workspaceUrl.protocol === "http:"
      ) {
        host = workspaceUrl.hostname.toLowerCase();
      }
    }
  } catch (_) {
    // Invalid hostname follows the legacy path.
  }

  // Validate container hostnames, allowing room for the "8082-" prefix.
  const validHost =
    host.endsWith(".workspace.crio.do") &&
    host.length <= 248 &&
    host.split(".")[0].length <= 58 &&
    host.split(".").every(label =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)
    );

  const isContainer =
    workspaceType === "WORKSPACE_TYPE_CONTAINER" && validHost;

  let frontendUrl;
  let config;

  if (isContainer) {
    frontendUrl = "https://8081-" + host;
    config = {
      workspaceHost: host,
      backendEndpoint: "https://8082-" + host + "/api/v1",
      frontendEndpoint: "https://8081-" + host
    };
  } else {
    if (workspaceType !== "WORKSPACE_TYPE_VM") {
      console.warn(
        "Workspace metadata is missing or invalid; using legacy VM URL format."
      );
    }

    const ip = execFileSync("curl", [
      "-fsS", "--connect-timeout", "5", "--max-time", "10",
      "https://checkip.amazonaws.com/"
    ], { encoding: "utf8" }).trim();

    if (isIP(ip) !== 4) {
      throw new Error("Public IP lookup did not return a valid IPv4 address.");
    }

    frontendUrl = "http://" + ip + ":8081";
    config = {
      workspaceIp: ip,
      backendEndpoint: "http://" + ip + ":8082/api/v1",
      frontendEndpoint: "http://" + ip + ":8081"
    };
  }

  const outputFile = path.join(projectDir, "src", "ipConfig.json");
  const temporaryFile = outputFile + "." + process.pid + ".tmp";

  // Replace the configuration only after the new file is fully written.
  try {
    fs.writeFileSync(temporaryFile, JSON.stringify(config, null, 2) + "\n");
    fs.renameSync(temporaryFile, outputFile);
  } catch (error) {
    try { fs.unlinkSync(temporaryFile); } catch (_) {}
    throw error;
  }

  console.log("Workspace URL mode: " + (isContainer ? "CONTAINER" : "VM"));
  console.log("Frontend URL: " + frontendUrl);
  console.log("Backend API base: " + config.backendEndpoint);
} catch (error) {
  console.error("Setup failed: " + error.message);
  process.exit(1);
}
NODE
