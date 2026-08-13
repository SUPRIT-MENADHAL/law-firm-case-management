/**
 * Demo data seeder. Idempotent: running twice resets and re-seeds.
 *
 *   npm run seed
 *
 * Creates demo admin, lawyers, staff, clients, cases, hearings, tasks,
 * notes, documents, notifications and activity logs.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('../config/env');
const connectDB = require('../config/db');

const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const ClientProfile = require('../models/ClientProfile');
const Case = require('../models/Case');
const Hearing = require('../models/Hearing');
const Task = require('../models/Task');
const Note = require('../models/Note');
const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

const PASSWORD = 'Demo@12345';

const log = (...args) => console.log('•', ...args);

const clean = async () => {
  await Promise.all([
    User.deleteMany({}),
    LawyerProfile.deleteMany({}),
    ClientProfile.deleteMany({}),
    Case.deleteMany({}),
    Hearing.deleteMany({}),
    Task.deleteMany({}),
    Note.deleteMany({}),
    Document.deleteMany({}),
    Notification.deleteMany({}),
    Activity.deleteMany({}),
  ]);
};

const makeUser = async (data) => {
  const u = await User.create({ ...data, password: PASSWORD });
  return u;
};

const seed = async () => {
  await connectDB();
  log('Clearing existing data…');
  await clean();

  log('Creating users…');
  const admin = await makeUser({ name: 'Anika Patel', email: 'admin@lawfirm.demo', role: 'admin', phone: '+91-90000-00001' });

  const lawyer1 = await makeUser({ name: 'Rahul Mehta', email: 'lawyer@lawfirm.demo', role: 'lawyer', phone: '+91-90000-00010' });
  const lawyer2 = await makeUser({ name: 'Priya Sharma', email: 'lawyer2@lawfirm.demo', role: 'lawyer', phone: '+91-90000-00011' });
  const lawyer3 = await makeUser({ name: 'Vikram Iyer', email: 'lawyer3@lawfirm.demo', role: 'lawyer', phone: '+91-90000-00012' });

  const staff1 = await makeUser({ name: 'Sneha Reddy', email: 'staff@lawfirm.demo', role: 'staff', phone: '+91-90000-00020' });
  const staff2 = await makeUser({ name: 'Arjun Nair', email: 'staff2@lawfirm.demo', role: 'staff', phone: '+91-90000-00021' });

  const client1 = await makeUser({ name: 'Anita Sharma', email: 'client@lawfirm.demo', role: 'client', phone: '+91-90000-00030' });
  const client2 = await makeUser({ name: 'Rajesh Kumar', email: 'client2@lawfirm.demo', role: 'client', phone: '+91-90000-00031' });
  const client3 = await makeUser({ name: 'Meera Iyer', email: 'client3@lawfirm.demo', role: 'client', phone: '+91-90000-00032' });
  const client4 = await makeUser({ name: 'Karan Singh', email: 'client4@lawfirm.demo', role: 'client', phone: '+91-90000-00033' });
  const client5 = await makeUser({ name: 'Divya Menon', email: 'client5@lawfirm.demo', role: 'client', phone: '+91-90000-00034' });

  await LawyerProfile.create([
    { user: lawyer1._id, barRegistrationNumber: 'BAR/2010/1234', specialization: ['property', 'civil'], experience: 14, officeLocation: 'Mumbai', bio: 'Senior counsel with focus on property disputes.' },
    { user: lawyer2._id, barRegistrationNumber: 'BAR/2014/5678', specialization: ['family', 'civil'], experience: 10, officeLocation: 'Bengaluru', bio: 'Family law specialist.' },
    { user: lawyer3._id, barRegistrationNumber: 'BAR/2016/9012', specialization: ['corporate', 'contract'], experience: 8, officeLocation: 'Delhi', bio: 'Corporate and commercial contracts.' },
  ]);

  await ClientProfile.create([
    { user: client1._id, address: '12 Park Avenue, Bengaluru', dateOfBirth: new Date('1985-04-12'), occupation: 'Architect' },
    { user: client2._id, address: '4 MG Road, Delhi', dateOfBirth: new Date('1978-09-23'), occupation: 'Business Owner' },
    { user: client3._id, address: '8 Marine Drive, Mumbai', dateOfBirth: new Date('1990-01-30'), occupation: 'Doctor' },
    { user: client4._id, address: '17 Indiranagar, Bengaluru', dateOfBirth: new Date('1982-11-05'), occupation: 'Software Engineer' },
    { user: client5._id, address: '22 Banjara Hills, Hyderabad', dateOfBirth: new Date('1995-06-17'), occupation: 'Designer' },
  ]);

  log('Creating cases…');
  const caseDefs = [
    {
      caseNumber: 'CASE-2026-0001',
      title: 'Property Ownership Dispute',
      description: 'Claimant asserts ownership over residential plot in Bengaluru. The opposing party contests the registered sale deed and claims a prior agreement.',
      caseType: 'property',
      status: 'in_progress',
      priority: 'high',
      client: client1._id,
      assignedLawyer: lawyer1._id,
      assignedStaff: [staff1._id],
      courtName: 'Bengaluru District Court',
      courtLocation: 'Bengaluru',
      judgeName: 'Justice K. Subramanian',
      filingDate: new Date('2026-02-12'),
      nextHearingDate: new Date('2026-08-25'),
      opposingParty: 'Gopal Real Estate Pvt. Ltd.',
      opposingLawyer: 'Adv. S. Krishnan',
      tags: ['real-estate', 'ownership'],
    },
    {
      caseNumber: 'CASE-2026-0002',
      title: 'Employment Termination Challenge',
      description: 'Claimant contests sudden termination and seeks reinstatement and back-wages.',
      caseType: 'employment',
      status: 'hearing_scheduled',
      priority: 'urgent',
      client: client2._id,
      assignedLawyer: lawyer3._id,
      assignedStaff: [staff2._id],
      courtName: 'Labour Court, Delhi',
      courtLocation: 'Delhi',
      judgeName: 'Justice N. Roy',
      filingDate: new Date('2026-03-04'),
      nextHearingDate: new Date('2026-08-30'),
      opposingParty: 'Northwind Logistics',
      opposingLawyer: 'Adv. P. Khanna',
      tags: ['employment', 'labour'],
    },
    {
      caseNumber: 'CASE-2026-0003',
      title: 'Family Property Partition',
      description: 'Petitioner seeks partition of ancestral property among siblings.',
      caseType: 'family',
      status: 'open',
      priority: 'medium',
      client: client3._id,
      assignedLawyer: lawyer2._id,
      assignedStaff: [staff1._id],
      courtName: 'Family Court, Mumbai',
      courtLocation: 'Mumbai',
      filingDate: new Date('2026-05-18'),
      nextHearingDate: new Date('2026-09-05'),
      opposingParty: 'Mohan Iyer',
      tags: ['family', 'property'],
    },
    {
      caseNumber: 'CASE-2026-0004',
      title: 'Breach of Software Contract',
      description: 'Vendor failed to deliver agreed services. Client seeks damages.',
      caseType: 'contract',
      status: 'judgment_pending',
      priority: 'high',
      client: client4._id,
      assignedLawyer: lawyer3._id,
      courtName: 'Commercial Court, Bengaluru',
      courtLocation: 'Bengaluru',
      filingDate: new Date('2026-01-22'),
      opposingParty: 'BlueStack Software Pvt. Ltd.',
      tags: ['contract', 'software'],
    },
    {
      caseNumber: 'CASE-2026-0005',
      title: 'Trademark Infringement Suit',
      description: 'Unauthorized use of registered trademark in e-commerce listings.',
      caseType: 'intellectual_property',
      status: 'in_progress',
      priority: 'medium',
      client: client5._id,
      assignedLawyer: lawyer1._id,
      assignedStaff: [staff2._id],
      courtName: 'IP Court, Hyderabad',
      courtLocation: 'Hyderabad',
      filingDate: new Date('2026-04-09'),
      nextHearingDate: new Date('2026-09-15'),
      opposingParty: 'ShopSwift E-com',
      tags: ['trademark', 'ip'],
    },
    {
      caseNumber: 'CASE-2026-0006',
      title: 'Cheque Bounce Complaint',
      description: 'Statutory complaint under Section 138 of the Negotiable Instruments Act.',
      caseType: 'criminal',
      status: 'open',
      priority: 'medium',
      client: client1._id,
      assignedLawyer: lawyer1._id,
      courtName: 'Magistrate Court, Bengaluru',
      filingDate: new Date('2026-06-30'),
      opposingParty: 'Manish Jain',
      tags: ['cheque-bounce', '138'],
    },
    {
      caseNumber: 'CASE-2026-0007',
      title: 'Shareholder Agreement Dispute',
      description: 'Disagreement over drag-along rights in private limited company.',
      caseType: 'corporate',
      status: 'in_progress',
      priority: 'high',
      client: client2._id,
      assignedLawyer: lawyer3._id,
      assignedStaff: [staff1._id],
      courtName: 'NCLT, Delhi',
      filingDate: new Date('2026-03-19'),
      nextHearingDate: new Date('2026-08-22'),
      opposingParty: 'Stellar Holdings',
      tags: ['corporate', 'shareholder'],
    },
    {
      caseNumber: 'CASE-2026-0008',
      title: 'Consumer Complaint - Defective Vehicle',
      description: 'Vehicle purchased within warranty has manufacturing defects.',
      caseType: 'civil',
      status: 'closed',
      priority: 'low',
      client: client3._id,
      assignedLawyer: lawyer2._id,
      courtName: 'Consumer Forum, Mumbai',
      filingDate: new Date('2025-12-04'),
      opposingParty: 'AutoMakers India',
      tags: ['consumer'],
    },
    {
      caseNumber: 'CASE-2026-0009',
      title: 'Medical Negligence Claim',
      description: 'Alleged negligence in surgical procedure leading to complications.',
      caseType: 'civil',
      status: 'in_progress',
      priority: 'urgent',
      client: client4._id,
      assignedLawyer: lawyer2._id,
      assignedStaff: [staff2._id],
      courtName: 'District Court, Bengaluru',
      judgeName: 'Justice R. Verma',
      filingDate: new Date('2026-02-28'),
      nextHearingDate: new Date('2026-08-18'),
      opposingParty: 'City Hospital',
      tags: ['medical-negligence'],
    },
    {
      caseNumber: 'CASE-2026-0010',
      title: 'Intellectual Property Licensing',
      description: 'Drafting and review of cross-border IP licensing agreement.',
      caseType: 'intellectual_property',
      status: 'open',
      priority: 'medium',
      client: client5._id,
      assignedLawyer: lawyer1._id,
      courtName: '—',
      filingDate: new Date('2026-07-02'),
      tags: ['ip', 'licensing'],
    },
  ];

  const cases = [];
  for (const def of caseDefs) {
    const c = await Case.create({ ...def, createdBy: admin._id });
    cases.push(c);
  }

  log('Creating hearings…');
  const hearingDefs = [
    { case: cases[0]._id, date: new Date('2026-08-25T10:30:00.000Z'), time: '10:30', court: cases[0].courtName, judge: cases[0].judgeName, purpose: 'Cross-examination', createdBy: lawyer1._id },
    { case: cases[1]._id, date: new Date('2026-08-30T11:00:00.000Z'), time: '11:00', court: cases[1].courtName, judge: cases[1].judgeName, purpose: 'Arguments', createdBy: lawyer3._id },
    { case: cases[2]._id, date: new Date('2026-09-05T09:30:00.000Z'), time: '09:30', court: cases[2].courtName, purpose: 'First hearing', createdBy: lawyer2._id },
    { case: cases[6]._id, date: new Date('2026-08-22T14:00:00.000Z'), time: '14:00', court: cases[6].courtName, purpose: 'Interim relief', createdBy: lawyer3._id },
    { case: cases[8]._id, date: new Date('2026-08-18T12:00:00.000Z'), time: '12:00', court: cases[8].courtName, judge: cases[8].judgeName, purpose: 'Evidence', createdBy: lawyer2._id },
  ];
  for (const h of hearingDefs) await Hearing.create(h);

  log('Creating tasks…');
  const taskDefs = [
    { title: 'Prepare evidence bundle', description: 'Compile and index documents for the August 25 hearing.', case: cases[0]._id, assignedTo: staff1._id, assignedBy: lawyer1._id, priority: 'high', dueDate: new Date('2026-08-23'), status: 'in_progress' },
    { title: 'Draft witness affidavit', description: 'Affidavit for client Anita Sharma.', case: cases[0]._id, assignedTo: lawyer1._id, assignedBy: lawyer1._id, priority: 'high', dueDate: new Date('2026-08-21'), status: 'todo' },
    { title: 'File rejoinder', description: 'Submit rejoinder to opposing counsel.', case: cases[1]._id, assignedTo: staff2._id, assignedBy: lawyer3._id, priority: 'urgent', dueDate: new Date('2026-08-19'), status: 'in_progress' },
    { title: 'Schedule mediation', description: 'Coordinate with mediator for parties.', case: cases[2]._id, assignedTo: lawyer2._id, assignedBy: lawyer2._id, priority: 'medium', dueDate: new Date('2026-08-30'), status: 'todo' },
    { title: 'Compile contract exhibits', description: 'Tag contract versions and changes.', case: cases[3]._id, assignedTo: staff1._id, assignedBy: lawyer3._id, priority: 'medium', dueDate: new Date('2026-08-26'), status: 'todo' },
    { title: 'Court fee receipts', description: 'Reconcile court fees paid.', case: cases[5]._id, assignedTo: staff2._id, assignedBy: lawyer1._id, priority: 'low', dueDate: new Date('2026-08-15'), status: 'overdue' },
  ];
  for (const t of taskDefs) await Task.create(t);

  log('Creating notes…');
  await Note.create([
    { case: cases[0]._id, author: lawyer1._id, content: 'Internal: Sale deed appears to be backdated. Need to verify stamp paper receipts.', visibility: 'internal' },
    { case: cases[0]._id, author: lawyer1._id, content: 'Client update: Next hearing on 25 Aug 2026 at Bengaluru District Court.', visibility: 'client_visible' },
    { case: cases[1]._id, author: lawyer3._id, content: 'Internal: Witness list needs review before Aug 30 hearing.', visibility: 'internal' },
    { case: cases[2]._id, author: lawyer2._id, content: 'Client: Please bring original property documents to next meeting.', visibility: 'client_visible' },
  ]);

  log('Creating documents (metadata only)…');
  await Document.create([
    {
      case: cases[0]._id,
      uploadedBy: lawyer1._id,
      fileName: 'sale_deed_2024.pdf',
      originalName: 'sale_deed_2024.pdf',
      fileUrl: 'https://example.com/uploads/sale_deed_2024.pdf',
      publicId: 'demo-sale-deed',
      fileType: 'application/pdf',
      fileSize: 240000,
      extractedText: 'This Sale Deed is made on 12th March 2024 between Mr. Gopal and Mrs. Anita Sharma for property at Plot 12, Park Avenue, Bengaluru. Total consideration of INR 1,20,00,000 paid by cheque. Possession handed over on 12th March 2024.',
      visibility: 'internal',
    },
    {
      case: cases[0]._id,
      uploadedBy: lawyer1._id,
      fileName: 'prior_agreement_draft.pdf',
      originalName: 'prior_agreement_draft.pdf',
      fileUrl: 'https://example.com/uploads/prior_agreement_draft.pdf',
      publicId: 'demo-prior',
      fileType: 'application/pdf',
      fileSize: 180000,
      extractedText: 'Draft agreement dated 2nd January 2024 references an earlier understanding between the parties regarding the same property. The draft was never executed.',
      visibility: 'internal',
    },
    {
      case: cases[1]._id,
      uploadedBy: staff2._id,
      fileName: 'termination_notice.txt',
      originalName: 'termination_notice.txt',
      fileUrl: 'https://example.com/uploads/termination_notice.txt',
      publicId: 'demo-termination',
      fileType: 'text/plain',
      fileSize: 12000,
      extractedText: 'Termination notice dated 5 February 2026 cites performance issues. The employee disputes the factual basis.',
      visibility: 'client_visible',
    },
  ]);

  log('Creating notifications and activity…');
  for (const c of cases.slice(0, 4)) {
    await Notification.create({ recipient: c.assignedLawyer, title: 'New case assigned', message: `${c.caseNumber} — ${c.title}`, type: 'case', relatedCase: c._id });
    await Notification.create({ recipient: c.client, title: 'Welcome to your case portal', message: `Your case ${c.caseNumber} has been opened.`, type: 'case', relatedCase: c._id });
  }
  for (const c of cases.slice(0, 4)) {
    await Activity.create({ user: admin._id, action: 'CREATE_CASE', case: c._id, description: `Admin opened ${c.caseNumber}`, ipAddress: '127.0.0.1' });
  }

  log('Done.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
