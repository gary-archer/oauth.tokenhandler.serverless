#!/bin/bash

#################################################################
# Free resources once your are finished running the token handler
#################################################################

cd "$(dirname "${BASH_SOURCE[0]}")"

export OAUTH_AGENT_HOSTNAME='x'
export SERVER_CERT='x'
export SERVER_KEY='x'
export COOKIE_ENCRYPTION_KEY='x'

cd gateway
docker compose --project-name tokenhandler down
