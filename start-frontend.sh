#!/bin/bash
# Start the React frontend
cd "$(dirname "$0")/frontend"

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

echo "Starting Smart Recipe Generator frontend on port 3000..."
npm start
