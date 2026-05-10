-- Supabase Supply Chain Ledger Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'Produced',
  location TEXT,
  manufacturer_id UUID REFERENCES auth.users(id),
  current_owner_id UUID REFERENCES auth.users(id),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions / History Table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- CREATION, TRANSFER, STATUS_UPDATE
  from_owner_id UUID REFERENCES auth.users(id),
  to_owner_id UUID REFERENCES auth.users(id),
  location TEXT,
  hash TEXT, -- Mocked blockchain hash
  metadata JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Product Policies
CREATE POLICY "Public read access for authenticated users" 
ON products FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Manufacturers can insert products" 
ON products FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = manufacturer_id);

CREATE POLICY "Current owners can update products" 
ON products FOR UPDATE 
TO authenticated 
USING (auth.uid() = current_owner_id);

-- Transaction Policies
CREATE POLICY "Public read access for transactions" 
ON transactions FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert transactions" 
ON transactions FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = from_owner_id OR auth.uid() = to_owner_id OR type = 'CREATION');
