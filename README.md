# Hyperledger Fabric Supply Chain Application

A full-stack supply-chain tracking application that integrates a React frontend with a Hyperledger Fabric blockchain backend. It enables end-to-end product traceability, secure ownership transfers, and role-based access for manufacturers, distributors, retailers, and administrators.

## Project Structure
- **/frontend**: Contains the React 19 (Vite) application, Tailwind CSS UI, and Supabase integration logic.
- **/fabric-samples**: Contains the backend blockchain configuration and Hyperledger Fabric test network scripts.

## Features
- **Role-Based Access Control**: Secure login and dashboards tailored for Manufacturers, Distributors, Retailers, and Admins via Supabase.
- **Product Registration**: Manufacturers can mint and register new products onto the blockchain.
- **Product Tracking**: View a product's complete, immutable lifecycle and location history.
- **Ownership Transfers**: Cryptographically secure transfers of product custody between supply chain entities.
- **Shipment Updates**: Real-time status updates recorded on the ledger.

## Getting Started

### 1. Backend Setup
1. Navigate to the `fabric-samples/test-network` directory.
2. Start the network and deploy the `basic` chaincode to `mychannel`:
   ```bash
   ./network.sh up createChannel -c mychannel -ca
   ./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-javascript/ -ccl javascript
   ```
3. Start the Fabric Express REST API Gateway (see the specific gateway directory within fabric-samples if configured).

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure your Supabase and Fabric API URLs.
4. Run the development server:
   ```bash
   npm run dev
   ```

### 3. Database Setup
Execute the SQL definitions in `frontend/supabase_schema.sql` within your Supabase project's SQL Editor to set up the necessary tables and Row Level Security (RLS) policies.

For more detailed information, please see the [frontend/README.md](./frontend/README.md) file.
