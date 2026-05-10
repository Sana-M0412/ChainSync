# Hyperledger Fabric Supply Chain Application

A full-stack supply-chain tracking application that integrates a React frontend with a Hyperledger Fabric blockchain backend. It enables end-to-end product traceability, secure ownership transfers, and role-based access for manufacturers, distributors, retailers, and administrators.

## Features
- **Role-Based Access Control**: Secure login and dashboards tailored for Manufacturers, Distributors, Retailers, and Admins via Supabase.
- **Product Registration**: Manufacturers can mint and register new products onto the blockchain.
- **Product Tracking**: View a product's complete, immutable lifecycle and location history.
- **Ownership Transfers**: Cryptographically secure transfers of product custody between supply chain entities.
- **Shipment Updates**: Real-time status updates recorded on the ledger.

## Tech Stack
### Frontend
- **Framework**: React 19 (via Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4, Framer Motion for animations
- **Routing**: React Router v7
- **Authentication & Database**: Supabase (PostgreSQL)

### Backend & Blockchain
- **Blockchain**: Hyperledger Fabric (Channel: `mychannel`, Chaincode: `basic`)
- **API Gateway**: Node.js Express REST API to communicate with the Fabric ledger.

## How It Works
1. **Authentication**: Users authenticate via Supabase. The app verifies their role (Manufacturer, Distributor, etc.).
2. **Blockchain Interactions**: When a user registers a product or updates a shipment, the React app sends a request to the Node.js API Gateway (`VITE_FABRIC_API_URL`).
3. **Smart Contracts**: The gateway invokes the Hyperledger Fabric chaincode (`invokeTransaction` or `queryLedger`), committing the change to the immutable ledger.
4. **Data Synchronization**: Off-chain data (like user profiles) is stored in Supabase, while the definitive truth for product ownership and history resides on the Hyperledger Fabric blockchain.

## Getting Started

### Prerequisites
- Node.js (v18+)
- Hyperledger Fabric test network (with REST API bridge)
- Supabase account

### 1. Backend Setup
1. Navigate to your Hyperledger Fabric samples directory (e.g., `fabric-samples/test-network`).
2. Start the network and deploy the `basic` chaincode to `mychannel`:
   ```bash
   ./network.sh up createChannel -c mychannel -ca
   ./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-javascript/ -ccl javascript
   ```
3. Start the Fabric Express REST API Gateway on `http://localhost:3000`.

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your variables:
   ```env
   VITE_SUPABASE_URL="your-supabase-url"
   VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
   VITE_FABRIC_API_URL="http://localhost:3000"
   VITE_FABRIC_CHANNEL="mychannel"
   VITE_FABRIC_CHAINCODE="basic"
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

### 3. Database Setup
1. Execute the SQL definitions in `supabase_schema.sql` within your Supabase project's SQL Editor to set up the necessary tables and Row Level Security (RLS) policies.

## Usage
- **Manufacturer**: Log in to register new products.
- **Distributor/Retailer**: Log in to update shipment statuses and accept ownership transfers.
- **All Users**: Can view the complete, verifiable history of any tracked product.
