require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { User } = require('../models/User');
const { Accident } = require('../models/Accident');
const { Ambulance } = require('../models/Ambulance');
const { Hospital } = require('../models/Hospital');
const { Assignment } = require('../models/Assignment');
const { Notification } = require('../models/Notification');

const seedDatabase = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Accident.deleteMany({}),
    Ambulance.deleteMany({}),
    Hospital.deleteMany({}),
    Assignment.deleteMany({}),
    Notification.deleteMany({})
  ]);

  // 1. Create Demo Users (1 Super Admin, 2 Ambulance Operators, 3 Hospital Admins, 1 Public Reporter)
  const users = await User.create([
    {
      name: 'Demo Super Admin',
      email: 'admin@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000001',
      role: 'SUPER_ADMIN'
    },
    {
      name: 'Demo Ambulance Operator 1',
      email: 'amb1@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000002',
      role: 'AMBULANCE_OPERATOR'
    },
    {
      name: 'Demo Ambulance Operator 2',
      email: 'amb2@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000003',
      role: 'AMBULANCE_OPERATOR'
    },
    {
      name: 'Demo Hospital Admin Chennai',
      email: 'hosp1@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000004',
      role: 'HOSPITAL_ADMIN'
    },
    {
      name: 'Demo Hospital Admin Coimbatore',
      email: 'hosp2@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000005',
      role: 'HOSPITAL_ADMIN'
    },
    {
      name: 'Demo Hospital Admin Madurai',
      email: 'hosp3@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000006',
      role: 'HOSPITAL_ADMIN'
    },
    {
      name: 'Demo Public Reporter',
      email: 'public@lifebridge.demo',
      password: 'Password@123',
      phone: '+91-9000000007',
      role: 'PUBLIC'
    }
  ]);

  const [, ambOp1, ambOp2, hospAdmin1, hospAdmin2, hospAdmin3, publicUser] = users;

  // 2. Create 3 Demo Hospitals in Tamil Nadu
  const hospitals = await Hospital.create([
    {
      hospitalName: 'Demo Rajiv Gandhi Trauma & Emergency Centre',
      address: 'Park Town, Chennai, Tamil Nadu 600003',
      location: { latitude: 13.0818, longitude: 80.2762 },
      adminId: hospAdmin1._id,
      totalBeds: 120,
      availableBeds: 28,
      icuAvailability: true,
      icuBedsAvailable: 8,
      traumaCareAvailability: true,
      emergencyReadiness: 'READY',
      contactNumber: '+91-44-25305000'
    },
    {
      hospitalName: 'Demo Kovai Emergency & Trauma Hospital',
      address: 'Avinashi Road, Coimbatore, Tamil Nadu 641018',
      location: { latitude: 11.0168, longitude: 76.9558 },
      adminId: hospAdmin2._id,
      totalBeds: 90,
      availableBeds: 19,
      icuAvailability: true,
      icuBedsAvailable: 5,
      traumaCareAvailability: true,
      emergencyReadiness: 'READY',
      contactNumber: '+91-422-2301393'
    },
    {
      hospitalName: 'Demo Madurai Government Trauma Wing',
      address: 'Goripalayam, Madurai, Tamil Nadu 625020',
      location: { latitude: 9.9252, longitude: 78.1198 },
      adminId: hospAdmin3._id,
      totalBeds: 85,
      availableBeds: 14,
      icuAvailability: false,
      icuBedsAvailable: 0,
      traumaCareAvailability: true,
      emergencyReadiness: 'LIMITED',
      contactNumber: '+91-452-2532535'
    }
  ]);

  // 3. Create 5 Demo Ambulances in Tamil Nadu
  const ambulances = await Ambulance.create([
    {
      vehicleNumber: 'TN-01-LB-1001',
      driverName: 'Demo Driver Karthik',
      contactNumber: '+91-9000010001',
      operatorId: ambOp1._id,
      currentLocation: { latitude: 13.0674, longitude: 80.2376, updatedAt: new Date() },
      availabilityStatus: 'AVAILABLE'
    },
    {
      vehicleNumber: 'TN-01-LB-1002',
      driverName: 'Demo Driver Senthil',
      contactNumber: '+91-9000010002',
      operatorId: ambOp1._id,
      currentLocation: { latitude: 13.0067, longitude: 80.2206, updatedAt: new Date() },
      availabilityStatus: 'DISPATCHED'
    },
    {
      vehicleNumber: 'TN-37-LB-2001',
      driverName: 'Demo Driver Murugan',
      contactNumber: '+91-9000010003',
      operatorId: ambOp2._id,
      currentLocation: { latitude: 11.0245, longitude: 76.9685, updatedAt: new Date() },
      availabilityStatus: 'AVAILABLE'
    },
    {
      vehicleNumber: 'TN-58-LB-3001',
      driverName: 'Demo Driver Aravind',
      contactNumber: '+91-9000010004',
      operatorId: ambOp2._id,
      currentLocation: { latitude: 9.9312, longitude: 78.1217, updatedAt: new Date() },
      availabilityStatus: 'AVAILABLE'
    },
    {
      vehicleNumber: 'TN-01-LB-1005',
      driverName: 'Demo Driver Vignesh',
      contactNumber: '+91-9000010005',
      operatorId: ambOp1._id,
      currentLocation: { latitude: 13.1067, longitude: 80.2896, updatedAt: new Date() },
      availabilityStatus: 'AVAILABLE'
    }
  ]);

  // 4. Create 10 Sample Accident Reports across Tamil Nadu (with clustered zones for realistic hotspot analytics)
  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);

  const accidents = await Accident.create([
    {
      accidentId: 'LB-ACC-2027-100001',
      reporterId: publicUser._id,
      reporterContact: { name: 'Demo Public Reporter', phone: '+91-9000000007' },
      accidentType: 'Two-wheeler accident',
      description: 'Two-wheeler skidded near Guindy flyover junction during peak traffic.',
      injuredCount: 2,
      reportedUrgency: 'HIGH',
      location: { latitude: 13.0102, longitude: 80.2155, address: 'Guindy Flyover, Chennai' },
      status: 'DISPATCHED',
      reportedAt: daysAgo(0)
    },
    {
      accidentId: 'LB-ACC-2027-100002',
      reporterId: publicUser._id,
      reporterContact: { name: 'Demo Witness 2', phone: '+91-9000000012' },
      accidentType: 'Car accident',
      description: 'Side-impact collision at Guindy Industrial Estate signal.',
      injuredCount: 3,
      reportedUrgency: 'CRITICAL',
      location: { latitude: 13.0124, longitude: 80.2181, address: 'Guindy Industrial Estate, Chennai' },
      status: 'REPORTED',
      reportedAt: daysAgo(1)
    },
    {
      accidentId: 'LB-ACC-2027-100003',
      reporterId: null,
      reporterContact: { name: 'Demo Bystander 3', phone: '+91-9000000013' },
      accidentType: 'Multi-vehicle accident',
      description: 'Three-vehicle pileup near Kathipara cloverleaf.',
      injuredCount: 5,
      reportedUrgency: 'CRITICAL',
      location: { latitude: 13.0085, longitude: 80.2102, address: 'Kathipara Junction, Chennai' },
      status: 'COMPLETED',
      reportedAt: daysAgo(4)
    },
    {
      accidentId: 'LB-ACC-2027-100004',
      reporterId: publicUser._id,
      reporterContact: { name: 'Demo Public Reporter', phone: '+91-9000000007' },
      accidentType: 'Pedestrian accident',
      description: 'Pedestrian hit near Anna Salai crossing.',
      injuredCount: 1,
      reportedUrgency: 'HIGH',
      location: { latitude: 13.0621, longitude: 80.2615, address: 'Anna Salai, Chennai' },
      status: 'COMPLETED',
      reportedAt: daysAgo(12)
    },
    {
      accidentId: 'LB-ACC-2027-100005',
      reporterId: null,
      reporterContact: { name: 'Demo Bystander 5', phone: '+91-9000000015' },
      accidentType: 'Two-wheeler accident',
      description: 'Bike collision near Anna Salai metro corridor.',
      injuredCount: 2,
      reportedUrgency: 'MEDIUM',
      location: { latitude: 13.0638, longitude: 80.2634, address: 'Thousand Lights, Chennai' },
      status: 'COMPLETED',
      reportedAt: daysAgo(20)
    },
    {
      accidentId: 'LB-ACC-2027-100006',
      reporterId: null,
      reporterContact: { name: 'Demo Bystander 6', phone: '+91-9000000016' },
      accidentType: 'Car accident',
      description: 'Highway divider impact on Avinashi Road.',
      injuredCount: 2,
      reportedUrgency: 'HIGH',
      location: { latitude: 11.0281, longitude: 76.9954, address: 'Avinashi Road, Coimbatore' },
      status: 'REPORTED',
      reportedAt: daysAgo(2)
    },
    {
      accidentId: 'LB-ACC-2027-100007',
      reporterId: null,
      reporterContact: { name: 'Demo Bystander 7', phone: '+91-9000000017' },
      accidentType: 'Two-wheeler accident',
      description: 'Two-wheeler collision near Peelamedu junction.',
      injuredCount: 1,
      reportedUrgency: 'MEDIUM',
      location: { latitude: 11.0295, longitude: 76.9972, address: 'Peelamedu, Coimbatore' },
      status: 'COMPLETED',
      reportedAt: daysAgo(35)
    },
    {
      accidentId: 'LB-ACC-2027-100008',
      reporterId: null,
      reporterContact: { name: 'Demo Bystander 8', phone: '+91-9000000018' },
      accidentType: 'Multi-vehicle accident',
      description: 'Bus and car collision on Madurai Ring Road.',
      injuredCount: 4,
      reportedUrgency: 'CRITICAL',
      location: { latitude: 9.9195, longitude: 78.1462, address: 'Ring Road, Madurai' },
      status: 'COMPLETED',
      reportedAt: daysAgo(45)
    },
    {
      accidentId: 'LB-ACC-2027-100009',
      reporterId: null,
      reporterContact: { name: 'Demo Bystander 9', phone: '+91-9000000019' },
      accidentType: 'Other',
      description: 'Commercial van overturned near Trichy bypass.',
      injuredCount: 2,
      reportedUrgency: 'HIGH',
      location: { latitude: 10.7905, longitude: 78.7047, address: 'NH-45 Bypass, Tiruchirappalli' },
      status: 'COMPLETED',
      reportedAt: daysAgo(62)
    },
    {
      accidentId: 'LB-ACC-2027-100010',
      reporterId: publicUser._id,
      reporterContact: { name: 'Demo Public Reporter', phone: '+91-9000000007' },
      accidentType: 'Car accident',
      description: 'Rear-end collision near Salem Five Roads.',
      injuredCount: 1,
      reportedUrgency: 'LOW',
      location: { latitude: 11.6643, longitude: 78.1460, address: 'Five Roads, Salem' },
      status: 'COMPLETED',
      reportedAt: daysAgo(80)
    }
  ]);

  // Link active ambulance TN-01-LB-1002 to active accident LB-ACC-2027-100001
  ambulances[1].assignedAccident = accidents[0]._id;
  await ambulances[1].save();

  // Create active and historical assignments for realistic analytics
  await Assignment.create([
    {
      accidentId: accidents[0]._id,
      ambulanceId: ambulances[1]._id,
      hospitalId: hospitals[0]._id,
      assignedBy: users[0]._id,
      assignedAt: new Date(now - 18 * 60 * 1000),
      dispatchedAt: new Date(now - 15 * 60 * 1000),
      estimatedArrival: {
        minutesToAccident: 8,
        minutesToHospital: 14,
        totalEstimatedMinutes: 22,
        etaTimestamp: new Date(now + 4 * 60 * 1000)
      },
      recommendationScore: {
        ambulanceDistanceKm: 2.1,
        hospitalDistanceKm: 9.8,
        hospitalScore: 91.4,
        notes: 'Seeded active emergency'
      },
      assignmentStatus: 'DISPATCHED'
    },
    {
      accidentId: accidents[2]._id,
      ambulanceId: ambulances[0]._id,
      hospitalId: hospitals[0]._id,
      assignedBy: users[0]._id,
      assignedAt: daysAgo(4),
      dispatchedAt: new Date(daysAgo(4).getTime() + 2 * 60000),
      arrivedAt: new Date(daysAgo(4).getTime() + 11 * 60000),
      completedAt: new Date(daysAgo(4).getTime() + 34 * 60000),
      estimatedArrival: {
        minutesToAccident: 9,
        minutesToHospital: 15,
        totalEstimatedMinutes: 24
      },
      assignmentStatus: 'COMPLETED'
    },
    {
      accidentId: accidents[6]._id,
      ambulanceId: ambulances[2]._id,
      hospitalId: hospitals[1]._id,
      assignedBy: users[0]._id,
      assignedAt: daysAgo(35),
      dispatchedAt: new Date(daysAgo(35).getTime() + 3 * 60000),
      arrivedAt: new Date(daysAgo(35).getTime() + 14 * 60000),
      completedAt: new Date(daysAgo(35).getTime() + 38 * 60000),
      estimatedArrival: {
        minutesToAccident: 10,
        minutesToHospital: 12,
        totalEstimatedMinutes: 22
      },
      assignmentStatus: 'COMPLETED'
    }
  ]);

  await Notification.create([
    {
      recipientRole: 'SUPER_ADMIN',
      title: 'System Seeded with Tamil Nadu Demo Data',
      message: '3 hospitals, 5 ambulances, and 10 sample accident records are ready.',
      type: 'SYSTEM',
      isRead: false
    },
    {
      recipientId: ambOp1._id,
      title: 'Active Dispatch: LB-ACC-2027-100001',
      message: 'TN-01-LB-1002 is dispatched to Guindy Flyover, Chennai.',
      type: 'AMBULANCE_DISPATCHED',
      isRead: false
    }
  ]);

  console.log('LifeBridge demo seed completed successfully.');
  await mongoose.connection.close();
};

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
