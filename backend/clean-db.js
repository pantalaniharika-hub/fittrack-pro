const { sequelize, MembershipPlan } = require('./models');

const cleanDatabase = async () => {
  try {
    console.log('Resetting and cleaning FitTrack Pro database for production handover...');
    
    // force: true drops all tables and recreates them completely empty
    await sequelize.sync({ force: true });
    console.log('Database tables cleared successfully.');
    
    // Seed default standard plans so the UI is ready to select packages immediately
    console.log('Registering base membership plans...');
    await MembershipPlan.bulkCreate([
      { name: 'Elite Monthly Pack', duration: 'monthly', price: 2000, isActive: true },
      { name: 'Quarterly Strength Pack', duration: 'quarterly', price: 5000, isActive: true },
      { name: 'Half-Yearly Endurance Pack', duration: 'half-yearly', price: 9000, isActive: true },
      { name: 'FitTrack Pro Annual Gold', duration: 'annual', price: 15000, isActive: true }
    ]);

    console.log('====================================================');
    console.log('  FITTRACK PRO DATABASE IS NOW A CLEAN SLATE!');
    console.log('  - All Members: Wiped (0 records)');
    console.log('  - All Trainers: Wiped (0 records)');
    console.log('  - All Check-In Logs: Wiped (0 records)');
    console.log('  - All Payments & Invoices: Wiped (0 records)');
    console.log('  - All System Notifications: Wiped (00 records)');
    console.log('  - Standard Membership plans: Pre-seeded (Monthly, Quarterly, Annual)');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('CRITICAL: Database cleaning failed:', error);
    process.exit(1);
  }
};

cleanDatabase();
