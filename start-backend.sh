#!/bin/bash
# Start the Spring Boot backend
cd "$(dirname "$0")/backend"

if [ -z "$OPENAI_API_KEY" ]; then
  echo "WARNING: OPENAI_API_KEY environment variable is not set."
  echo "Set it with: export OPENAI_API_KEY=sk-your-key-here"
  echo ""
fi

echo "Starting Smart Recipe Generator backend on port 8080..."
./mvnw spring-boot:run
