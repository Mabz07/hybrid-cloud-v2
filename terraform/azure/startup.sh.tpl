#!/bin/bash
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y git curl psmisc ca-certificates gnupg openjdk-21-jdk maven
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
npm install -g serve
mkdir -p /opt/apps
chown -R azureuser:azureuser /opt/apps
touch /opt/apps/.ready
