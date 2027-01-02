#!/bin/bash

############################################################
# A shared script to build and run the token handler locally
############################################################

cd "$(dirname "${BASH_SOURCE[0]}")"
SLS='./node_modules/.bin/sls'

#
# Copy down the correct configuration
#
export COOKIE_ENCRYPTION_KEY=$(openssl rand 32 | xxd -p -c 64)
envsubst < environments/config.local-template.json > config.json

#
# Create SSL certificates if required
#
./certs/create.sh
if [ $? -ne 0 ]; then
  exit 1
fi

#
# Install dependencies if needed
#
npm ci
if [ $? -ne 0 ]; then
  echo 'Problem encountered installing dependencies'
  exit 1
fi

#
# Enforce code quality checks
#
npm run lint
if [ $? -ne 0 ]; then
  echo 'Code quality checks failed'
  exit 1
fi

#
# Generate a cookie encryption key for each deployment 
#
export COOKIE_ENCRYPTION_KEY=$(openssl rand 32 | xxd -p -c 64)

#
# Run an API gateway that provides the token handler's public HTTPS URLs
#
./gateway/start.sh
if [ $? -ne 0 ]; then
  exit 1
fi

#
# Run a utility API that implements both the OAuth Agent and OAuth Proxy roles in serverless offline on HTTP port 8002
#
rm -rf dist 2>/dev/null
npx tsx tools/start.ts
if [ $? -ne 0 ]; then
  echo 'Problem encountered running the token handler'
  exit 1
fi
