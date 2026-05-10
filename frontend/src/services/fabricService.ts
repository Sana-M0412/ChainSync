import axios from 'axios';

const FABRIC_API_URL = import.meta.env.VITE_FABRIC_API_URL;
const CHANNEL = import.meta.env.VITE_FABRIC_CHANNEL;
const CHAINCODE = import.meta.env.VITE_FABRIC_CHAINCODE;

const fabricClient = axios.create({
  baseURL: FABRIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fabricService = {
  /**
   * Invokes a transaction on the Hyperledger Fabric ledger
   */
  invokeTransaction: async (fcn: string, args: string[], identity?: string) => {
    if (!FABRIC_API_URL) {
      console.warn(`[Fabric] API URL not configured. Mocking ${fcn} ledger response.`);
      return { 
        txId: 'mock_' + Math.random().toString(36).substring(7),
        status: 'SUCCESS',
        message: `Transaction ${fcn} successfully submitted (MOCK)`,
        data: { id: args[0], status: 'MOCKED' } 
      };
    }

    try {
      const response = await fabricClient.post('/invoke', {
        channel: CHANNEL,
        chaincode: CHAINCODE,
        fcn,
        args,
        identity: identity || 'user1'
      });
      
      // Expected HLF Gateway Response Structure:
      // { txId, status, message, data }
      return {
        txId: response.data.txId,
        status: response.data.status || 'SUCCESS',
        message: response.data.message || 'Transaction executed successfully',
        data: response.data.data || null
      };
    } catch (error) {
      console.error(`[Fabric] ${fcn} failed:`, error);
      throw error;
    }
  },

  /**
   * Queries the Hyperledger Fabric ledger
   */
  queryLedger: async (fcn: string, args: string[]) => {
    if (!FABRIC_API_URL) {
      console.warn(`[Fabric] API URL not configured. Returning empty for ${fcn}.`);
      return null;
    }

    try {
      const response = await fabricClient.post('/query', {
        channel: CHANNEL,
        chaincode: CHAINCODE,
        fcn,
        args
      });
      
      // HLF REST API often returns data directly or wrapped in a result field
      return response.data.result !== undefined ? response.data.result : response.data;
    } catch (error) {
      console.error(`[Fabric] Query ${fcn} failed:`, error);
      throw error;
    }
  }
};
