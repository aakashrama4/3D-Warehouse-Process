#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🏭 Warehouse Operations Platform - Setup Script${NC}"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Node.js version:${NC} $(node --version)"
echo -e "${GREEN}✅ npm version:${NC} $(npm --version)"

# Install root dependencies
echo -e "\n${YELLOW}📦 Installing root dependencies...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install root dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Root dependencies installed${NC}"

# Install server dependencies
echo -e "\n${YELLOW}📦 Installing server dependencies...${NC}"
cd server
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install server dependencies${NC}"
    exit 1
fi
cd ..
echo -e "${GREEN}✅ Server dependencies installed${NC}"

# Install client dependencies
echo -e "\n${YELLOW}📦 Installing client dependencies...${NC}"
cd client
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install client dependencies${NC}"
    exit 1
fi
cd ..
echo -e "${GREEN}✅ Client dependencies installed${NC}"

echo -e "\n${GREEN}=================================================="
echo "✅ Setup Complete!${NC}"
echo "=================================================="

echo -e "\n${YELLOW}To start the platform, run:${NC}"
echo -e "${GREEN}npm run dev${NC}"

echo -e "\nThen open your browser to: ${GREEN}http://localhost:3000${NC}"
echo ""
