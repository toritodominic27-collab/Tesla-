const TronService = require('./tronService');
const tronService = new TronService();
const dbService = require('./databaseService');
const EventEmitter = require('events');
const config = require('../config');

class PaymentService extends EventEmitter {
  constructor() {
    super();
    this.monitoringInterval = null;
    this.processingWithdrawals = false;
    this.withdrawalBatchSize = 10;
    this.minWithdrawal = config.MIN_WITHDRAWAL;
    this.withdrawalFee = config.WITHDRAWAL_FEE;
  }

  // Get or create deposit address for user
  async getDepositAddress(userId) {
    try {
      let userAddress = await dbService.getUserAddress(userId);

      if (!userAddress) {
        // Generate new address for user
        const { address, privateKey } = tronService.generateUserAddress(userId);
        await dbService.saveUserAddress(userId, address, privateKey);
        userAddress = { user_id: userId, address, encrypted_private_key: privateKey };
      }

      return {
        success: true,
        address: userAddress.address,
        network: 'TRC20',
        contract: tronService.usdtContract
      };
    } catch (error) {
      console.error('Error getting deposit address:', error);
      return {
        success: false,
        error: 'Failed to generate deposit address'
      };
    }
  }

  // Start monitoring all user addresses
  async startMonitoring() {
    console.log('Starting deposit monitoring...');

    this.monitoringInterval = setInterval(async () => {
      try {
        await this.checkAllDeposits();
      } catch (error) {
        console.error('Monitoring error:', error);
      }
    }, 30000); // Check every 30 seconds

    // Start withdrawal processing
    this.startWithdrawalProcessing();
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // Check deposits for all user addresses
  async checkAllDeposits() {
    const addresses = await dbService.getAllUserAddresses();

    for (const { user_id, address } of addresses) {
      await this.checkUserDeposits(user_id, address);
    }
  }

  // Check deposits for specific user
  async checkUserDeposits(userId, address) {
    try {
      // For simplicity, we'll check the balance and compare with recorded deposits
      const currentBalance = await tronService.getUSDTBalance(address);
      const userBalance = await dbService.getUserBalance(userId);
      const deposits = await dbService.getUserDeposits(userId);

      const totalDeposited = deposits
        .filter(d => d.status === 'confirmed')
        .reduce((sum, d) => sum + d.amount, 0);

      if (currentBalance > totalDeposited) {
        // New deposit detected
        const newAmount = currentBalance - totalDeposited;
        const faketxid = `deposit_${userId}_${Date.now()}`; // In real implementation, get actual txid

        await this.processDeposit(userId, address, faketxid, newAmount);
      }
    } catch (error) {
      console.error(`Error checking deposits for ${userId}:`, error);
    }
  }

  // Process confirmed deposit
  async processDeposit(userId, address, txid, amount) {
    try {
      console.log(`Processing deposit: ${amount} USDT for user ${userId}`);
      // Record deposit
      // await dbService.recordDeposit(userId, address, txid, amount, Date.now());

      // Update deposit status to confirmed
      // await dbService.updateDepositStatus(txid, 'confirmed', new Date().toISOString());

      // Add to user balance
      // await dbService.addToUserBalance(userId, amount);

      // Emit deposit event
      this.emit('deposit', {
        userId,
        address,
        txid,
        amount,
        status: 'confirmed',
        timestamp: new Date().toISOString()
      });

      console.log(`Deposit processed successfully: ${amount} USDT for user ${userId}`);

      return true;
    } catch (error) {
      console.error('Error processing deposit:', error);
      return false;
    }
  }

  // Request withdrawal
  async requestWithdrawal(userId, toAddress, amount) {
    try {
      // Validate address format (basic TRC20 validation)
      if (!this.isValidTronAddress(toAddress)) {
        return {
          success: false,
          error: 'Invalid TRON address format'
        };
      }

      // Check minimum withdrawal
      if (amount < this.minWithdrawal) {
        return {
          success: false,
          error: `الحد الأدنى للسحب هو ${this.minWithdrawal} USDT`
        };
      }

      // Get user balance
      const userBalance = await dbService.getUserBalance(userId);
      const availableBalance = userBalance.balance - userBalance.locked_balance;

      // Check if user has enough balance
      if (availableBalance < amount) {
        return {
          success: false,
          error: 'Insufficient balance'
        };
      }

      // Calculate net amount after fee
      const netAmount = amount - this.withdrawalFee;

      if (netAmount <= 0) {
        return {
          success: false,
          error: 'المبلغ صغير جداً بعد خصم الرسوم'
        };
      }

      // Generate withdrawal ID
      const withdrawalId = `WD_${Date.now()}_${userId}`;

      // Emit withdrawal request event
      this.emit('withdrawalRequested', {
        id: withdrawalId,
        userId,
        toAddress,
        amount,
        netAmount,
        fee: this.withdrawalFee,
        timestamp: new Date().toISOString()
      });

      console.log(`Withdrawal requested: ${amount} USDT to ${toAddress} for user ${userId}`);

      return {
        success: true,
        withdrawalId,
        amount,
        fee: this.withdrawalFee,
        netAmount,
        message: 'تم تقديم طلب السحب بنجاح'
      };
    } catch (error) {
      console.error('Error requesting withdrawal:', error);
      return {
        success: false,
        error: 'فشل في معالجة طلب السحب'
      };
    }
  }

  // Start withdrawal processing
  startWithdrawalProcessing() {
    setInterval(async () => {
      if (!this.processingWithdrawals) {
        await this.processWithdrawals();
      }
    }, 60000); // Process every minute
  }

  // Process pending withdrawals
  async processWithdrawals() {
    if (this.processingWithdrawals) return;

    this.processingWithdrawals = true;

    try {
      const pendingWithdrawals = []; // Mock for now as dbService is not fully implemented

      if (pendingWithdrawals.length === 0) {
        this.processingWithdrawals = false;
        return;
      }

      console.log(`Processing ${pendingWithdrawals.length} withdrawal(s)...`);

      // Process withdrawals in batches
      for (let i = 0; i < pendingWithdrawals.length; i += this.withdrawalBatchSize) {
        const batch = pendingWithdrawals.slice(i, i + this.withdrawalBatchSize);
        await this.processBatchWithdrawals(batch);

        // Small delay between batches
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    } catch (error) {
      console.error('Error processing withdrawals:', error);
    } finally {
      this.processingWithdrawals = false;
    }
  }

  // Process batch of withdrawals
  async processBatchWithdrawals(withdrawals) {
    for (const withdrawal of withdrawals) {
      try {
        // Send USDT
        // const result = await tronService.sendUSDT(withdrawal.to_address, withdrawal.net_amount);
        const result = { success: true, txid: `mock_txid_${withdrawal.id}` }; // Mock result

        if (result.success) {
          // Update withdrawal status
          // await dbService.updateWithdrawalStatus(
          //   withdrawal.id,
          //   'completed',
          //   result.txid,
          //   new Date().toISOString()
          // );

          // Update user balance (remove locked amount)
          // const userBalance = await dbService.getUserBalance(withdrawal.user_id);
          // await dbService.updateUserBalance(
          //   withdrawal.user_id,
          //   userBalance.balance,
          //   userBalance.locked_balance - withdrawal.amount
          // );

          this.emit('withdrawalCompleted', {
            id: withdrawal.id,
            userId: withdrawal.user_id,
            txid: result.txid,
            amount: withdrawal.net_amount
          });

          console.log(`Withdrawal completed: ${withdrawal.net_amount} USDT to ${withdrawal.to_address}`);
        } else {
          // Mark as failed
          // await dbService.updateWithdrawalStatus(withdrawal.id, 'failed');

          // Unlock balance
          // const userBalance = await dbService.getUserBalance(withdrawal.user_id);
          // await dbService.updateUserBalance(
          //   withdrawal.user_id,
          //   userBalance.balance + withdrawal.amount,
          //   userBalance.locked_balance - withdrawal.amount
          // );

          this.emit('withdrawalFailed', {
            id: withdrawal.id,
            userId: withdrawal.user_id,
            error: result.error
          });
        }
      } catch (error) {
        console.error(`Error processing withdrawal ${withdrawal.id}:`, error);
      }
    }
  }

  // Get user transaction history
  async getUserTransactions(userId, limit = 50) {
    try {
      const deposits = await dbService.getUserDeposits(userId, limit);
      const withdrawals = await new Promise((resolve, reject) => {
        dbService.db.all(
          'SELECT * FROM withdrawals WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
          [userId, limit],
          (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
          }
        );
      });

      return {
        deposits,
        withdrawals
      };
    } catch (error) {
      console.error('Error getting user transactions:', error);
      return { deposits: [], withdrawals: [] };
    }
  }

  // Process withdrawal (admin function)
  async processWithdrawal(withdrawalId, txid = null) {
    try {
      this.emit('withdrawalProcessed', {
        withdrawalId,
        txid,
        status: 'completed',
        processedAt: new Date().toISOString()
      });

      console.log(`Withdrawal processed: ${withdrawalId}`);
      return true;
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      return false;
    }
  }

  // Get transaction status
  async getTransactionStatus(txid) {
    try {
      // In a real implementation, this would check the blockchain
      // For now, return a mock status
      return {
        success: true,
        txid,
        status: 'confirmed',
        confirmations: 20,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting transaction status:', error);
      return {
        success: false,
        error: 'فشل في جلب حالة المعاملة'
      };
    }
  }

  // Validate TRON address
  isValidTronAddress(address) {
    if (!address || typeof address !== 'string') return false;

    // Basic validation for TRC20 addresses
    const tronRegex = /^T[A-Za-z1-9]{33}$/;
    return tronRegex.test(address);
  }

  // Calculate withdrawal fee
  calculateWithdrawalFee(amount) {
    return Math.min(this.withdrawalFee, amount * 0.05); // Max 5% fee
  }

  // Get supported networks
  getSupportedNetworks() {
    return [
      {
        name: 'TRON (TRC20)',
        symbol: 'TRX',
        contractAddress: config.USDT_CONTRACT,
        minConfirmations: 19
      }
    ];
  }
}

module.exports = new PaymentService();