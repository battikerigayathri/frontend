#!/bin/bash
set -e

LOGDIR=/home/ec2-user/logs
sudo mkdir -p "$LOGDIR"
LOGFILE="$LOGDIR/docker-build-$(date +%Y%m%d_%H%M%S).log"

# Copy env
sudo cp /home/ec2-user/.env /home/ec2-user/myapp/

# Run docker-compose
sudo docker build -t resmed-ai-frontend:latest . 2>&1 \
  | while IFS= read -r line; do
      # Prefix with timestamp and echo
      echo "$(date '+%Y-%m-%d %H:%M:%S')  $line"
    done \
  | tee -a "$LOGFILE"

# Stop and cleanup docker
sudo docker stop $(sudo docker ps -aq) || true
sudo docker system prune --force || true

# Restart containers (if needed)
sudo docker run -d -p 3000:3000 resmed-ai-frontend

#