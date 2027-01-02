#!/bin/bash

#####################
# Run the API gateway
#####################

cd "$(dirname "${BASH_SOURCE[0]}")"

#
# Load environment variables
#
export SERVER_CERT="$(cat ../certs/authsamples-dev.ssl.crt)"
export SERVER_KEY="$(cat ../certs/authsamples-dev.ssl.key)"

#
# Set the profile, to determine whether the OAuth agent runs in Docker
#
if [ "$DOCKERTOKENHANDLER" == 'true' ]; then
  PROFILE='DOCKERTOKENHANDLER'
else
  PROFILE='DEVELOPMENT'
fi

#
# Deploy the API gateway to Docker, and optionally the OAuth Agent
#
docker compose --project-name tokenhandler down 2>/dev/null
docker compose --project-name tokenhandler --profile "$PROFILE" up --force-recreate --detach
if [ $? -ne 0 ]; then
  echo 'Problem encountered running the Docker deployment'
  exit 1
fi
