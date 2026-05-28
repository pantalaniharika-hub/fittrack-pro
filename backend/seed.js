const bcrypt = require('bcryptjs');
const { 
  sequelize, 
  MembershipPlan, 
  Trainer, 
  Member, 
  Attendance, 
  Payment, 
  Notification, 
  AuditLog 
} = require('./models');

const seedDatabase = async () => {
  try {
    console.log('Synchronizing database schemas and resetting tables...');
    await sequelize.sync({ force: true });
    console.log('Database synced successfully.');

    // 1. Seed Membership Plans
    console.log('Seeding Membership Plans...');
    const plans = await MembershipPlan.bulkCreate([
      { name: 'Elite Monthly Pack', duration: 'monthly', price: 2000, isActive: true },
      { name: 'Quarterly Strength Pack', duration: 'quarterly', price: 5000, isActive: true },
      { name: 'Half-Yearly Endurance Pack', duration: 'half-yearly', price: 9000, isActive: true },
      { name: 'FitTrack Pro Annual Gold', duration: 'annual', price: 15000, isActive: true }
    ]);
    console.log(`Seeded ${plans.length} Membership Plans.`);

    // 2. Seed Trainers (password is 'trainer123')
    console.log('Seeding Trainers...');
    const hashedPassword = await bcrypt.hash('trainer123', 10);
    const trainers = await Trainer.bulkCreate([
      {
        name: 'Alex Rivas',
        email: 'alex@fittrackpro.com',
        phone: '+91 98765 43210',
        password: hashedPassword,
        specialty: 'Powerlifting & Hypertrophy',
        salary: 45000,
        schedule: JSON.stringify({ days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], hours: '06:00 AM - 02:00 PM' })
      },
      {
        name: 'Sarah Connor',
        email: 'sarah@fittrackpro.com',
        phone: '+91 98765 43211',
        password: hashedPassword,
        specialty: 'HIIT, Strength & Cardio',
        salary: 48000,
        schedule: JSON.stringify({ days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hours: '02:00 PM - 10:00 PM' })
      },
      {
        name: 'Vikram Malhotra',
        email: 'vikram@fittrackpro.com',
        phone: '+91 98765 43212',
        password: hashedPassword,
        specialty: 'Functional Training & Kinesiology',
        salary: 40000,
        schedule: JSON.stringify({ days: ['Monday', 'Wednesday', 'Friday', 'Saturday'], hours: '08:00 AM - 04:00 PM' })
      }
    ]);
    console.log(`Seeded ${trainers.length} Trainers.`);

    // 3. Seed Members
    console.log('Seeding Members...');
    const today = new Date();
    
    const getFutureDate = (months) => {
      const d = new Date();
      d.setMonth(d.getMonth() + months);
      return d.toISOString().split('T')[0];
    };

    const getPastDate = (days) => {
      const d = new Date();
      d.setDate(d.getDate() - days);
      return d.toISOString().split('T')[0];
    };

    const hashedMemberPassword = await bcrypt.hash('member123', 10);

    const memberData = [
      {
        fullName: 'Kabir Sharma',
        email: 'kabir@gmail.com',
        phone: '+91 98888 11111',
        address: 'Sec-15, Rohini, New Delhi',
        photoUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200',
        gender: 'male',
        joiningDate: getPastDate(90),
        expiryDate: getFutureDate(3),
        membershipPlanId: plans[2].id, // Half-Yearly
        trainerId: trainers[0].id, // Alex Rivas
        status: 'active',
        height: 180,
        weight: 85.5,
        bmi: 26.4,
        fitnessGoals: 'Muscle Gain & Strength Increase',
        emergencyContact: JSON.stringify({ name: 'Ramesh Sharma', phone: '+91 98888 22222', relation: 'Father' }),
        password: hashedMemberPassword,
        timingSlot: 'Morning: 06:00 AM - 08:00 AM'
      },
      {
        fullName: 'Ananya Roy',
        email: 'ananya@gmail.com',
        phone: '+91 98888 33333',
        address: 'Bandra West, Mumbai',
        photoUrl: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&q=80&w=200',
        gender: 'female',
        joiningDate: getPastDate(45),
        expiryDate: getFutureDate(1),
        membershipPlanId: plans[1].id, // Quarterly
        trainerId: trainers[1].id, // Sarah Connor
        status: 'active',
        height: 165,
        weight: 56,
        bmi: 20.6,
        fitnessGoals: 'Fat Loss & Athletic Mobility',
        emergencyContact: JSON.stringify({ name: 'Sujata Roy', phone: '+91 98888 44444', relation: 'Mother' }),
        password: hashedMemberPassword,
        timingSlot: 'Evening: 05:00 PM - 07:00 PM'
      },
      {
        fullName: 'Rahul Varma',
        email: 'rahul@gmail.com',
        phone: '+91 98888 55555',
        address: 'Indiranagar, Bengaluru',
        photoUrl: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=200',
        gender: 'male',
        joiningDate: getPastDate(120),
        expiryDate: getFutureDate(8),
        membershipPlanId: plans[3].id, // Annual
        trainerId: trainers[2].id, // Vikram Malhotra
        status: 'active',
        height: 175,
        weight: 79.2,
        bmi: 25.9,
        fitnessGoals: 'Functional Stamina & Flexibility',
        emergencyContact: JSON.stringify({ name: 'Preeti Varma', phone: '+91 98888 66666', relation: 'Spouse' }),
        password: hashedMemberPassword,
        timingSlot: 'Night: 08:00 PM - 10:00 PM'
      },
      {
        fullName: 'Meera Iyer',
        email: 'meera@gmail.com',
        phone: '+91 98888 77777',
        address: 'Adyar, Chennai',
        photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
        gender: 'female',
        joiningDate: getPastDate(20),
        expiryDate: getFutureDate(1),
        membershipPlanId: plans[0].id, // Monthly
        trainerId: null, // Self-training
        status: 'active',
        height: 160,
        weight: 52.4,
        bmi: 20.5,
        fitnessGoals: 'Cardiovascular Fitness & Health maintenance',
        emergencyContact: JSON.stringify({ name: 'K. Iyer', phone: '+91 98888 88888', relation: 'Father' }),
        password: hashedMemberPassword,
        timingSlot: 'Morning: 08:00 AM - 10:00 AM'
      },
      {
        fullName: 'Zayn Malik',
        email: 'zayn@gmail.com',
        phone: '+91 97777 11111',
        address: 'Salt Lake, Kolkata',
        photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
        gender: 'male',
        joiningDate: getPastDate(60),
        expiryDate: getPastDate(30), // Expired 30 days ago
        membershipPlanId: plans[0].id,
        trainerId: trainers[0].id,
        status: 'expired',
        height: 178,
        weight: 70,
        bmi: 22.1,
        fitnessGoals: 'Bodybuilding & Aesthetics',
        emergencyContact: JSON.stringify({ name: 'Yasmin Malik', phone: '+91 97777 22222', relation: 'Sister' }),
        password: hashedMemberPassword,
        timingSlot: 'Evening: 05:00 PM - 07:00 PM'
      },
      {
        fullName: 'Neha Kapoor',
        email: 'neha@gmail.com',
        phone: '+91 97777 33333',
        address: 'Gachibowli, Hyderabad',
        photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        gender: 'female',
        joiningDate: getPastDate(15),
        expiryDate: getFutureDate(3),
        membershipPlanId: plans[1].id,
        trainerId: trainers[1].id,
        status: 'frozen', // Membership frozen
        height: 168,
        weight: 64,
        bmi: 22.7,
        fitnessGoals: 'Muscle Toning & Yoga integration',
        emergencyContact: JSON.stringify({ name: 'Aman Kapoor', phone: '+91 97777 44444', relation: 'Brother' }),
        password: hashedMemberPassword,
        timingSlot: 'Morning: 06:00 AM - 08:00 AM'
      },
      {
        fullName: 'Rohan Gupta',
        email: 'rohan@gmail.com',
        phone: '+91 97777 55555',
        address: 'GK-2, New Delhi',
        photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
        gender: 'male',
        joiningDate: getPastDate(10),
        expiryDate: getFutureDate(1),
        membershipPlanId: plans[0].id,
        trainerId: null,
        status: 'active',
        height: 172,
        weight: 90,
        bmi: 30.4,
        fitnessGoals: 'Weight Loss & Cardiovascular stamina',
        emergencyContact: JSON.stringify({ name: 'Sanjay Gupta', phone: '+91 97777 66666', relation: 'Father' }),
        password: hashedMemberPassword,
        timingSlot: 'Night: 08:00 PM - 10:00 PM'
      }
    ];

    const members = await Member.bulkCreate(memberData);
    console.log(`Seeded ${members.length} Members.`);

    // 4. Seed Attendance History (logs for last 10 days)
    console.log('Seeding Attendance Records...');
    const attendanceLogs = [];
    const methods = ['QR', 'MemberID', 'Phone'];

    // Generate logs for last 10 days
    for (let day = 0; day < 10; day++) {
      const logDateString = getPastDate(day);
      
      members.forEach((member, index) => {
        // Skip frozen/expired members mostly, active members attend 70% of times
        if (member.status === 'frozen' || (member.status === 'expired' && new Date(member.expiryDate) < new Date(logDateString))) {
          return;
        }

        const attended = Math.random() > 0.3;
        if (attended) {
          // Set varying entry times: morning (7-10am) or evening (5-8pm)
          const isMorning = Math.random() > 0.4;
          const entryHour = isMorning ? Math.floor(Math.random() * 3) + 7 : Math.floor(Math.random() * 3) + 17; // 7-9am or 5-7pm
          const entryMin = Math.floor(Math.random() * 60);
          
          const checkInTime = new Date(`${logDateString}T${String(entryHour).padStart(2, '0')}:${String(entryMin).padStart(2, '0')}:00`);
          
          // Checkout duration 45-120 minutes
          const duration = Math.floor(Math.random() * 75) + 45;
          const checkOutTime = new Date(checkInTime.getTime() + duration * 60 * 1000);

          attendanceLogs.push({
            memberId: member.id,
            checkIn: checkInTime,
            checkOut: checkOutTime,
            durationMinutes: duration,
            method: methods[Math.floor(Math.random() * methods.length)],
            date: logDateString
          });
        }
      });
    }

    // Seed live occupancy check-ins (currently inside the gym)
    console.log('Seeding Live Check-Ins for today...');
    const liveDateString = today.toISOString().split('T')[0];
    
    // Check-in Kabir & Ananya & Rohan today (no checkout for Kabir and Rohan = currently inside!)
    const activeMembers = members.filter(m => m.status === 'active');
    
    // 1. Kabir checked in 1.5 hours ago, still inside
    const kabir = activeMembers[0];
    const kabirCheckIn = new Date(today.getTime() - 90 * 60 * 1000);
    attendanceLogs.push({
      memberId: kabir.id,
      checkIn: kabirCheckIn,
      checkOut: null,
      durationMinutes: null,
      method: 'QR',
      date: liveDateString
    });

    // 2. Rohan checked in 30 mins ago, still inside
    const rohan = activeMembers.find(m => m.fullName.includes('Rohan'));
    if (rohan) {
      const rohanCheckIn = new Date(today.getTime() - 30 * 60 * 1000);
      attendanceLogs.push({
        memberId: rohan.id,
        checkIn: rohanCheckIn,
        checkOut: null,
        durationMinutes: null,
        method: 'MemberID',
        date: liveDateString
      });
    }

    // 3. Ananya checked in 3 hours ago and checked out 1.5 hours ago
    const ananya = activeMembers[1];
    const ananyaCheckIn = new Date(today.getTime() - 180 * 60 * 1000);
    const ananyaCheckOut = new Date(today.getTime() - 90 * 60 * 1000);
    attendanceLogs.push({
      memberId: ananya.id,
      checkIn: ananyaCheckIn,
      checkOut: ananyaCheckOut,
      durationMinutes: 90,
      method: 'Phone',
      date: liveDateString
    });

    await Attendance.bulkCreate(attendanceLogs);
    console.log(`Seeded ${attendanceLogs.length} Attendance logs.`);

    // 5. Seed Payments (GST 18% automatically calculated)
    console.log('Seeding Payment History...');
    const payments = [];

    // Helper to generate Invoice Number (e.g. FTP-2026-0001)
    let invoiceCount = 1;
    const genInvoiceNum = () => {
      const num = String(invoiceCount++).padStart(4, '0');
      return `FTP-2026-${num}`;
    };

    // Build historical payments
    members.forEach((member) => {
      // Find pricing of their respective plan
      const plan = plans.find(p => p.id === member.membershipPlanId);
      if (!plan) return;

      const baseAmount = plan.price;
      const gst = parseFloat((baseAmount * 0.18).toFixed(2));
      const total = baseAmount + gst;

      // Seed primary subscription payment
      payments.push({
        memberId: member.id,
        amount: baseAmount,
        gstAmount: gst,
        totalAmount: total,
        paymentMethod: ['UPI', 'Cash', 'Card'][Math.floor(Math.random() * 3)],
        status: 'paid',
        invoiceNumber: genInvoiceNum(),
        paymentDate: new Date(member.joiningDate)
      });

      // Seed secondary payment for long term members
      if (new Date(member.joiningDate) < new Date(getPastDate(60))) {
        payments.push({
          memberId: member.id,
          amount: 500, // standard trainer personal session fee
          gstAmount: 90,
          totalAmount: 590,
          paymentMethod: 'UPI',
          status: 'paid',
          invoiceNumber: genInvoiceNum(),
          paymentDate: new Date(getPastDate(30))
        });
      }
    });

    await Payment.bulkCreate(payments);
    console.log(`Seeded ${payments.length} Payments.`);

    // 6. Seed Notifications & Audit Logs
    console.log('Seeding Alerts & Logs...');
    await Notification.bulkCreate([
      {
        title: 'Membership Expiring Soon',
        message: 'Your elite fitness pack expires in 12 days. Renew today to keep your daily personal trainer lock!',
        type: 'expiry',
        isRead: false,
        memberId: members[1].id
      },
      {
        title: 'Pending Dues Reminder',
        message: 'Personal training locker dues are pending. Please clear your balance of 590 INR at the reception counter.',
        type: 'payment',
        isRead: false,
        memberId: members[0].id
      },
      {
        title: 'Annual Gym Maintenance Closure',
        message: 'Attention FitTrack Members: The main strength floor will remain closed for deep sanitization and calibration on Sunday, May 31st from 8 AM to 2 PM.',
        type: 'announcement',
        isRead: false,
        memberId: null // Global
      }
    ]);

    await AuditLog.bulkCreate([
      {
        userId: 'admin_root',
        role: 'Admin',
        action: 'DATABASE_INITIALIZATION',
        details: 'System seeding script executed. Database successfully populated with base datasets.'
      },
      {
        userId: trainers[0].id,
        role: 'Trainer',
        action: 'MEMBER_SCHEDULE_UPDATE',
        details: `Alex Rivas updated the workout splits assignment for Kabir Sharma to "Strength Gaining & Conditioning".`
      }
    ]);
    console.log('Successfully completed database seeding.');
  } catch (error) {
    console.error('Fatal Seeding Failure:', error);
    process.exit(1);
  }
};

// Run seed if launched directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
