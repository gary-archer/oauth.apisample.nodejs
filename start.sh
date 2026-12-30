#!/bin/bash

##########################################################################
# A script to build and run the API locally
# On Windows, ensure that you have first set Git bash as the node.js shell
# - npm config set script-shell "C:\\Program Files\\git\\bin\\bash.exe"
##########################################################################

cd "$(dirname "${BASH_SOURCE[0]}")"

#
# Ensure that the development configuration is used
#
cp deployment/environments/dev/api.config.json ./api.config.json

#
# Create SSL certificates if required
#
./certs/create.sh
if [ $? -ne 0 ]; then
  exit 1
fi

#
# Run the API gateway unless we are already running a token handler
#
if [ "$(docker compose ls | grep tokenhandler)" == '' ]; then
  ./gateway/start.sh
  if [ $? -ne 0 ]; then
    exit 1
  fi
fi

#
# Call a shared script to run the API
#
./run_api.sh
if [ $? -ne 0 ]; then
  exit 1
fi
