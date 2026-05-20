import { supabase } from '../lib/supabase';
import { fabricService } from './fabricService';
import { Product, ProductHistory } from '../types';

export const blockchainService = {
  createProduct: async (productData: any) => {
    const { data: userData } = await supabase.auth.getUser();
    const userMeta = userData?.user?.user_metadata;
    
    const productID = productData.productID || productData.sku || 'SKU-' + Date.now();
    const productName = productData.productName;
    const manufacturer = productData.manufacturer || userMeta?.username || userData?.user?.email || 'Local Developer';
    const owner = productData.owner || manufacturer;
    const location = productData.location || 'Factory';
    const status = 'Produced';

    // 1. Invoke Hyperledger Fabric Chaincode (CreateProduct)
    // Order: productID, productName, manufacturer, owner, location, status
    let ledgerTxId = 'mock_' + Math.random().toString(36).substring(7);
    try {
      const result = await fabricService.invokeTransaction('CreateProduct', [
        productID,
        productName,
        manufacturer,
        owner,
        location,
        status
      ]);
      if (result?.txId) ledgerTxId = result.txId;
    } catch (err: any) {
      console.error('[Fabric] Ledger unsynced during creation', err);
      const backendError = err.response?.data?.error || err.message || String(err);
      throw new Error(`Blockchain failure: ${backendError}`);
    }

    // 2. Persist to Dashboard DB (Supabase)
    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          sku: productID,
          name: productName,
          description: productData.description || '',
          status: status,
          manufacturer_id: userData?.user?.id || 'mock-local-user',
          current_owner_id: userData?.user?.id || 'mock-local-user',
          location: location,
          metadata: { category: productData.category, hlf_tx_id: ledgerTxId }
        },
      ])
      .select()
      .single();

    if (error) console.warn("Supabase insert failed, relying purely on ledger:", error);

    // 3. Log the creation transaction with the HLF transaction ID
    if (!error) {
      await supabase.from('transactions').insert([
        {
          product_id: data.id,
          type: 'CREATION',
          to_owner_id: userData.user?.id,
          location: location,
          hash: ledgerTxId
        }
      ]);
    }

    return {
      productID: data?.id || productID,
      productName: data?.name || productName,
      manufacturer: manufacturer,
      owner: owner,
      location: data?.location || location,
      status: data?.status || status,
      timestamp: data?.created_at || new Date().toISOString()
    };
  },

  getAllProducts: async (): Promise<Product[]> => {
    // 1. Try to query from HLF Ledger first
    try {
      const ledgerProducts = await fabricService.queryLedger('GetAllProducts', []);
      if (ledgerProducts && Array.isArray(ledgerProducts)) {
        return ledgerProducts.map((p: any) => ({
          productID: p.ID || p.id || p.productID,
          productName: p.Name || p.name || p.productName,
          manufacturer: p.Manufacturer || p.manufacturer,
          owner: p.Owner || p.owner,
          location: p.Location || p.location || 'N/A',
          status: p.Status || p.status,
          timestamp: p.Timestamp || p.timestamp
        }));
      }
    } catch (err) {
      console.warn('[Fabric] Failed to query GetAllProducts from ledger, falling back to database', err);
    }

    // 2. Fallback to Supabase
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        manufacturer:manufacturer_id(id, username),
        owner:current_owner_id(id)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(p => ({
      productID: p.id,
      productName: p.name,
      manufacturer: p.manufacturer?.username || p.manufacturer_id,
      owner: p.current_owner_id,
      location: p.location || 'N/A',
      status: p.status,
      timestamp: p.created_at
    }));
  },

  readProduct: async (id: string): Promise<Product> => {
    // 1. Try to query from HLF Ledger
    try {
      const ledgerProduct = await fabricService.queryLedger('ReadProduct', [id]);
      if (ledgerProduct) {
        return {
          productID: ledgerProduct.ID || ledgerProduct.id || ledgerProduct.productID,
          productName: ledgerProduct.Name || ledgerProduct.name || ledgerProduct.productName,
          manufacturer: ledgerProduct.Manufacturer || ledgerProduct.manufacturer,
          owner: ledgerProduct.Owner || ledgerProduct.owner,
          location: ledgerProduct.Location || ledgerProduct.location,
          status: ledgerProduct.Status || ledgerProduct.status,
          timestamp: ledgerProduct.Timestamp || ledgerProduct.timestamp
        };
      }
    } catch (err) {
      console.warn(`[Fabric] Failed to ReadProduct ${id} from ledger, falling back to database`);
    }

    // 2. Fallback to Supabase
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return {
      productID: data.id,
      productName: data.name,
      manufacturer: data.manufacturer_id,
      owner: data.current_owner_id,
      location: data.location,
      status: data.status,
      timestamp: data.created_at
    };
  },

  updateProduct: async (id: string, updateData: any) => {
    // General Update Product chaincode call
    // Assuming it takes [productID, name, manufacturer, owner, location, status]
    const { data: current } = await supabase.from('products').select('*').eq('id', id).single();
    
    const args = [
      id,
      updateData.name || current.name,
      current.manufacturer_id, // Usually manufacturer ID stays same
      updateData.owner || current.current_owner_id,
      updateData.location || current.location,
      updateData.status || current.status
    ];

    const result = await fabricService.invokeTransaction('UpdateProduct', args);
    
    const { error } = await supabase.from('products').update({
      name: updateData.name,
      location: updateData.location,
      status: updateData.status
    }).eq('id', id);
    if (error) console.warn("Supabase update failed, relying on ledger:", error);

    return result;
  },

  updateStatus: async (id: string, newStatus: string, location?: string) => {
    const { data: userData } = await supabase.auth.getUser();
    
    // 1. Invoke HLF (UpdateStatus and optionally UpdateLocation)
    let ledgerTxId = 'mock_' + Math.random().toString(36).substring(7);
    try {
      // Deployed chaincode expects [productID, status]
      const resultStatus = await fabricService.invokeTransaction('UpdateStatus', [id, newStatus]);
      if (resultStatus?.txId) ledgerTxId = resultStatus.txId;
      
      if (location) {
        // Deployed chaincode expects [productID, location]
        await fabricService.invokeTransaction('UpdateLocation', [id, location]);
      }
    } catch (err) {
      console.warn('[Fabric] Ledger unsynced during updates');
    }

    const { data, error } = await supabase
      .from('products')
      .update({ status: newStatus, location: location || 'Transit Node' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.warn("Supabase update failed, relying on ledger:", error);
      return { id, status: newStatus, location };
    }

    // Log status update
    await supabase.from('transactions').insert([
      {
        product_id: id,
        type: 'STATUS_UPDATE',
        from_owner_id: userData.user?.id,
        location: location || 'Transit Node',
        metadata: { prev_status: data?.status || 'Unknown', new_status: newStatus },
        hash: ledgerTxId
      }
    ]);

    return data;
  },

  transferOwnership: async (productId: string, newOwnerId: string) => {
    const { data: userData } = await supabase.auth.getUser();

    // 1. Invoke HLF (TransferOwnership)
    // Deployed chaincode expects [productID, newOwner]
    let ledgerTxId = 'mock_' + Math.random().toString(36).substring(7);
    try {
      const result = await fabricService.invokeTransaction('TransferOwnership', [productId, newOwnerId]);
      if (result?.txId) ledgerTxId = result.txId;
    } catch (err) {
      console.warn('[Fabric] Ledger unsynced during transfer');
    }

    const { data, error } = await supabase
      .from('products')
      .update({ current_owner_id: newOwnerId })
      .eq('id', productId)
      .select()
      .single();

    if (error) {
       console.warn("Supabase transfer failed, relying on ledger:", error);
       return { id: productId, current_owner_id: newOwnerId };
    }

    // Log the transfer
    await supabase.from('transactions').insert([
      {
        product_id: productId,
        type: 'TRANSFER',
        from_owner_id: userData.user?.id,
        to_owner_id: newOwnerId,
        hash: ledgerTxId
      }
    ]);

    return data;
  },

  getProductHistory: async (productId: string): Promise<ProductHistory[]> => {
    // 1. Try to fetch from HLF Ledger (GetProductHistory)
    try {
      const ledgerHistory = await fabricService.queryLedger('GetProductHistory', [productId]);
      if (ledgerHistory && Array.isArray(ledgerHistory)) {
        return ledgerHistory.map((tx: any) => ({
          id: tx.transactionId || tx.TxId || tx.txId || Math.random().toString(36).substring(7),
          productId: productId,
          type: (tx.value?.status || tx.value?.Status || tx.Value?.Status) ? 'STATUS_UPDATE' : 'TRANSACTION',
          from: 'N/A',
          to: tx.value?.owner || tx.value?.Owner || tx.Value?.Owner || 'N/A',
          location: tx.value?.Location || tx.value?.location || tx.Value?.Location || 'N/A',
          timestamp: (tx.timestamp && tx.timestamp.seconds) ? new Date((tx.timestamp.seconds.low !== undefined ? tx.timestamp.seconds.low : tx.timestamp.seconds) * 1000).toISOString() : (tx.value?.timestamp || tx.Value?.timestamp || tx.timestamp || new Date().toISOString()),
          hash: tx.transactionId || tx.txId || tx.TxId,
          value: {
            productID: productId,
            status: tx.value?.status || tx.value?.Status || tx.Value?.Status || 'Update',
            productName: tx.value?.productName || tx.value?.Name || tx.Value?.Name || '',
            manufacturer: tx.value?.manufacturer || tx.value?.Manufacturer || tx.Value?.Manufacturer || '',
            owner: tx.value?.owner || tx.value?.Owner || tx.Value?.Owner || '',
            location: tx.value?.location || tx.value?.Location || tx.Value?.Location || '',
            timestamp: (tx.timestamp && tx.timestamp.seconds) ? new Date((tx.timestamp.seconds.low !== undefined ? tx.timestamp.seconds.low : tx.timestamp.seconds) * 1000).toISOString() : (tx.value?.timestamp || tx.Value?.timestamp || tx.timestamp || new Date().toISOString())
          }
        }));
      }
    } catch (err: any) {
      console.warn(`[Fabric] Failed to GetProductHistory for ${productId} from ledger`);
      const backendError = err.response?.data?.error || err.message || String(err);
      throw new Error(`Blockchain query failed: ${backendError}`);
    }

    // 2. Fallback to Supabase
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('product_id', productId)
      .order('timestamp', { ascending: false });

    if (error) throw error;
    
    return (data || []).map(tx => ({
      id: tx.id,
      productId: tx.product_id,
      type: tx.type,
      from: tx.from_owner_id || 'N/A',
      to: tx.to_owner_id || 'N/A',
      location: tx.location || 'Unknown',
      timestamp: tx.timestamp || tx.created_at,
      hash: tx.hash,
      value: {
        productID: tx.product_id,
        status: tx.metadata?.new_status || 'Update',
        productName: '', 
        manufacturer: '',
        owner: '',
        location: tx.location || '',
        timestamp: tx.timestamp || tx.created_at
      }
    }));
  },
};
