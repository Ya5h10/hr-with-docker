import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { io } from '../server';
import { emitCreditUpdate } from '../socket';

const prisma = new PrismaClient();

// Get credit balance
export const getCreditBalance = async (req: AuthRequest, res: Response) => {
  try {
    let balance = await prisma.creditBalance.findUnique({
      where: { consultancyId: req.user!.consultancyId },
    });

    // Create balance if doesn't exist
    if (!balance) {
      balance = await prisma.creditBalance.create({
        data: {
          consultancyId: req.user!.consultancyId,
          balance: 0,
          reserved: 0,
        },
      });
    }

    res.json(balance);
  } catch (error) {
    console.error('Get credit balance error:', error);
    res.status(500).json({ error: 'Failed to fetch credit balance' });
  }
};

// Get credit transactions
export const getCreditTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const { type, status, page = '1', limit = '50' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      consultancyId: req.user!.consultancyId,
    };

    if (type) where.type = type;
    if (status) where.status = status;

    const [transactions, total] = await Promise.all([
      prisma.creditTransaction.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.creditTransaction.count({ where }),
    ]);

    res.json({
      transactions,
      total,
      page: parseInt(page as string),
      totalPages: Math.ceil(total / parseInt(limit as string)),
    });
  } catch (error) {
    console.error('Get credit transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

// Purchase credits
export const purchaseCredits = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, packageId } = req.body;

    // Get current balance
    let balance = await prisma.creditBalance.findUnique({
      where: { consultancyId: req.user!.consultancyId },
    });

    if (!balance) {
      balance = await prisma.creditBalance.create({
        data: {
          consultancyId: req.user!.consultancyId,
          balance: 0,
          reserved: 0,
        },
      });
    }

    // Create transaction
    const transaction = await prisma.creditTransaction.create({
      data: {
        consultancyId: req.user!.consultancyId,
        type: 'PURCHASE',
        status: 'PENDING',
        amount,
        balance: balance.balance,
        description: `Credit purchase - Package ${packageId || 'Custom'}`,
      },
    });

    // In a real application, this would integrate with a payment gateway (Razorpay)
    // For now, we'll simulate immediate success
    const updatedBalance = await prisma.$transaction(async (tx) => {
      await tx.creditTransaction.update({
        where: { id: transaction.id },
        data: {
          status: 'COMPLETED',
        },
      });

      return await tx.creditBalance.update({
        where: { consultancyId: req.user!.consultancyId },
        data: {
          balance: { increment: amount },
        },
      });
    });

    const completedTransaction = await prisma.creditTransaction.findUnique({
      where: { id: transaction.id },
    });

    // Emit real-time update
    emitCreditUpdate(io as any, req.user!.consultancyId, updatedBalance.balance, completedTransaction);

    res.json({
      transaction: completedTransaction,
      balance: updatedBalance.balance,
      message: 'Credits purchased successfully',
    });
  } catch (error) {
    console.error('Purchase credits error:', error);
    res.status(500).json({ error: 'Failed to purchase credits' });
  }
};

// Deduct credits (internal use)
export const deductCredits = async (
  consultancyId: string,
  amount: number,
  description: string
): Promise<{ success: boolean; balance?: number; error?: string }> => {
  try {
    const balance = await prisma.creditBalance.findUnique({
      where: { consultancyId },
    });

    if (!balance || balance.balance < amount) {
      return { success: false, error: 'Insufficient credits' };
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedBalance = await tx.creditBalance.update({
        where: { consultancyId },
        data: {
          balance: { decrement: amount },
        },
      });

      const transaction = await tx.creditTransaction.create({
        data: {
          consultancyId,
          type: 'USAGE',
          status: 'COMPLETED',
          amount: -amount,
          balance: updatedBalance.balance,
          description,
        },
      });

      return { updatedBalance, transaction };
    });

    // Emit real-time update
    emitCreditUpdate(io as any, consultancyId, result.updatedBalance.balance, result.transaction);

    return { success: true, balance: result.updatedBalance.balance };
  } catch (error) {
    console.error('Deduct credits error:', error);
    return { success: false, error: 'Failed to deduct credits' };
  }
};

// Get usage statistics
export const getUsageStats = async (req: AuthRequest, res: Response) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period as string));

    const transactions = await prisma.creditTransaction.findMany({
      where: {
        consultancyId: req.user!.consultancyId,
        type: 'USAGE',
        createdAt: { gte: startDate },
      },
    });

    // Aggregate by category
    const stats = transactions.reduce((acc: any, transaction) => {
      const category = transaction.description.split(' ')[0]; // e.g., "AI", "Resume", "Outreach"
      
      if (!acc[category]) {
        acc[category] = {
          category,
          credits: 0,
          count: 0,
        };
      }

      acc[category].credits += Math.abs(transaction.amount);
      acc[category].count += 1;

      return acc;
    }, {});

    res.json({
      stats: Object.values(stats),
      period: parseInt(period as string),
      totalUsed: transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0),
    });
  } catch (error) {
    console.error('Get usage stats error:', error);
    res.status(500).json({ error: 'Failed to fetch usage statistics' });
  }
};

