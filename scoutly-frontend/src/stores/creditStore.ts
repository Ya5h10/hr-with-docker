import { create } from 'zustand';
import { LegacyCreditTransaction, CreditTransaction } from '@/types';

interface CreditStore {
  balance: number;
  transactions: (LegacyCreditTransaction | CreditTransaction)[];
  updateBalance: (balance: number) => void;
  setBalance: (balance: number) => void;
  addTransaction: (transaction: LegacyCreditTransaction | CreditTransaction) => void;
  setTransactions: (transactions: (LegacyCreditTransaction | CreditTransaction)[]) => void;
}

export const useCreditStore = create<CreditStore>((set) => ({
  balance: 0,
  transactions: [],

  updateBalance: (balance) => {
    set({ balance });
  },

  setBalance: (balance) => {
    set({ balance });
  },

  addTransaction: (transaction) => {
    set((state) => ({
      transactions: [transaction, ...state.transactions],
      balance: transaction.balance_after,
    }));
  },

  setTransactions: (transactions) => {
    set({ transactions });
  },
}));

