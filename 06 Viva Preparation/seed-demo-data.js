// Demo data for Member 4 Module 1 (Group Batch with Waitlist) and Module 2 (Online Live Class & Attendance).
//
// Where to run: the VS Code terminal of the project folder, while MySQL is running:
//   node "..\..\06 Viva Preparation\seed-demo-data.js"
//
// Safe to run again: it resets the demo accounts, the demo tutors' batches, the demo
// students' tuitions, all their classes and any blocks between them to the starting
// state below. Other users
// (and their data) are not touched.
// This file is kept outside the project folder, so it is never pushed to GitHub.

const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');

// Used only when the script is not run from inside a project folder.
const DEFAULT_PROJECT = 'F:/Academic Project/CSE471 Project/05 Project Code/otms-git';
const project = fs.existsSync(path.join(process.cwd(), 'src', 'models', 'index.js'))
  ? process.cwd()
  : DEFAULT_PROJECT;

if (!fs.existsSync(path.join(project, 'node_modules'))) {
  console.error(`No packages in ${project}. Run "npm.cmd install" in that folder first.`);
  process.exit(1);
}

// Use the project's own packages and .env (this file lives outside the project).
const projectRequire = createRequire(path.join(project, 'package.json'));
projectRequire('dotenv').config({ path: path.join(project, '.env') });
const bcrypt = projectRequire('bcryptjs');
const {
  sequelize, User, GroupBatch, BatchMember, BatchWaitlist,
  TuitionPost, TuitionApplication, ActiveTuition, LiveClass, ClassAttendance, Block,
} = require(path.join(project, 'src', 'models'));

const PASSWORD = 'demo1234';

// verificationStatus: Member 3's Feature 10. Unverified users can browse but cannot act.
const TUTORS = {
  rahim: {
    name: 'Rahim Uddin', email: 'rahim.tutor@test.com', area: 'Dhanmondi, Dhaka',
    qualification: 'BSc in Physics, University of Dhaka', subjects: 'Physics, Higher Math',
    bio: 'Physics and Higher Math tutor with 4 years of experience.', verificationStatus: 'verified',
  },
  farhana: {
    name: 'Farhana Akter', email: 'farhana.tutor@test.com', area: 'Mirpur, Dhaka',
    qualification: 'BSc in Chemistry, Jahangirnagar University', subjects: 'Chemistry, Biology, Mathematics',
    bio: 'I teach Chemistry, Biology and Mathematics for SSC and HSC students.', verificationStatus: 'verified',
  },
  imran: {
    name: 'Imran Chowdhury', email: 'imran.tutor@test.com', area: 'Uttara, Dhaka',
    qualification: 'BA in English, North South University', subjects: 'English, ICT',
    bio: 'English and ICT tutor for school and college students.', verificationStatus: 'unverified',
  },
};

const STUDENTS = {
  karim: { name: 'Karim Ahmed', email: 'karim.student@test.com', area: 'Dhanmondi, Dhaka' },
  nusrat: { name: 'Nusrat Jahan', email: 'nusrat.student@test.com', area: 'Mohammadpur, Dhaka' },
  tanvir: { name: 'Tanvir Hasan', email: 'tanvir.student@test.com', area: 'Mirpur, Dhaka' },
  sadia: { name: 'Sadia Islam', email: 'sadia.student@test.com', area: 'Uttara, Dhaka' },
  mim: { name: 'Mim Rahman', email: 'mim.student@test.com', area: 'Banani, Dhaka' },
  arif: { name: 'Arif Hossain', email: 'arif.student@test.com', area: 'Gulshan, Dhaka' },
  rafi: { name: 'Rafi Ahmed', email: 'rafi.student@test.com', area: 'Badda, Dhaka' }, // no batch; has a tuition
};

// members = students with a seat; waitlist = students waiting, in order (#1 first)
// pastClasses = finished online classes (Module 2): days ago, and who attended
const BATCHES = [
  { tutor: 'rahim', subject: 'Physics', classLevel: 'Class 9', schedule: 'Sun, Tue - 5:00 PM', feePerStudent: 2500, maxSeats: 3,
    members: ['karim', 'nusrat', 'sadia'], waitlist: ['tanvir', 'mim'],
    pastClasses: [
      { daysAgo: 7, title: 'Motion and speed', present: ['karim', 'nusrat', 'sadia'] },
      { daysAgo: 5, title: 'Newton\'s laws', present: ['karim'] },
      { daysAgo: 3, title: 'Work and energy', present: ['karim', 'nusrat', 'sadia'] },
      { daysAgo: 1, title: 'Revision', present: ['karim', 'nusrat'] },
    ] },
  { tutor: 'rahim', subject: 'Higher Math', classLevel: 'HSC', schedule: 'Mon, Wed - 7:00 PM', feePerStudent: 3000, maxSeats: 4,
    members: ['karim', 'arif'], waitlist: [], pastClasses: [] },
  { tutor: 'farhana', subject: 'Chemistry', classLevel: 'Class 10', schedule: 'Sat, Thu - 4:00 PM', feePerStudent: 2800, maxSeats: 2,
    members: ['nusrat', 'tanvir'], waitlist: ['arif'],
    pastClasses: [
      { daysAgo: 6, title: 'Atoms and molecules', present: ['nusrat', 'tanvir'] },
      { daysAgo: 2, title: 'Chemical bonds', present: ['nusrat'] },
    ] },
  { tutor: 'farhana', subject: 'Biology', classLevel: 'SSC', schedule: 'Fri - 10:00 AM', feePerStudent: 2000, maxSeats: 5,
    members: ['mim'], waitlist: [], pastClasses: [] },
  { tutor: 'imran', subject: 'English', classLevel: 'Class 8', schedule: 'Sun, Wed - 6:00 PM', feePerStudent: 1800, maxSeats: 6,
    members: [], waitlist: [], pastClasses: [] },
  { tutor: 'imran', subject: 'ICT', classLevel: 'HSC', schedule: 'Tue, Thu - 8:00 PM', feePerStudent: 2200, maxSeats: 2,
    members: ['sadia'], waitlist: [], pastClasses: [] },
];

// An active tuition (Member 2's Feature 5): Rafi's post, accepted application from Farhana.
const TUITION = {
  student: 'rafi', tutor: 'farhana', subject: 'Mathematics', classLevel: 'Class 10', daysPerWeek: 3, fee: 5000, startedDaysAgo: 20,
  pastClasses: [
    { daysAgo: 12, title: 'Algebra basics', present: ['rafi'] },
    { daysAgo: 8, title: 'Linear equations', present: [] },
    { daysAgo: 4, title: 'Geometry', present: ['rafi'] },
  ],
};

const daysAgo = (d, h = 0) => new Date(Date.now() - d * 86400000 - h * 3600000);
const minutesAfter = (date, m) => new Date(date.getTime() + m * 60000);

async function upsertUser(data, role, passwordHash) {
  const values = { ...data, role, passwordHash, isActive: true, needsRoleSelection: false };
  const existing = await User.findOne({ where: { email: data.email } });
  if (existing) {
    await existing.update(values);
    return existing;
  }
  return User.create(values);
}

// Finished classes for a batch or a tuition, with attendance rows a few minutes after the start.
async function addPastClasses(owner, tutorId, classes, ids, label) {
  for (const c of classes) {
    const startedAt = daysAgo(c.daysAgo, 2);
    const roomName = `otms-demo-${label}-${c.daysAgo}d`;
    const liveClass = await LiveClass.create({
      ...owner, tutorId, title: c.title, roomName, roomUrl: `https://example.daily.co/${roomName}`,
      status: 'ended', endedAt: minutesAfter(startedAt, 60), createdAt: startedAt,
    });
    for (const [n, s] of c.present.entries()) {
      await ClassAttendance.create({ liveClassId: liveClass.id, studentId: ids[s], createdAt: minutesAfter(startedAt, 2 + n) });
    }
  }
}

async function main() {
  await sequelize.authenticate();
  await sequelize.sync({ alter: false }); // creates the tables if the app has never been started

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const ids = {};
  for (const [key, t] of Object.entries(TUTORS)) ids[key] = (await upsertUser(t, 'tutor', passwordHash)).id;
  for (const [key, s] of Object.entries(STUDENTS)) {
    ids[key] = (await upsertUser({ verificationStatus: 'verified', ...s }, 'student', passwordHash)).id;
  }
  const tutorIds = Object.keys(TUTORS).map((k) => ids[k]);
  const studentIds = Object.keys(STUDENTS).map((k) => ids[k]);

  // Reset. ON DELETE CASCADE removes the seats, waitlists, classes, attendance and payments too.
  await GroupBatch.destroy({ where: { tutorId: tutorIds } });
  await ActiveTuition.destroy({ where: { studentId: studentIds } });
  await TuitionPost.destroy({ where: { studentId: studentIds } }); // their applications go too
  // Member 3's blocks between demo accounts (the demo starts with nobody blocked)
  const demoIds = [...tutorIds, ...studentIds];
  await Block.destroy({ where: { blockerId: demoIds, blockedId: demoIds } });

  for (const [i, b] of BATCHES.entries()) {
    const batch = await GroupBatch.create({
      tutorId: ids[b.tutor], subject: b.subject, classLevel: b.classLevel, schedule: b.schedule,
      feePerStudent: b.feePerStudent, maxSeats: b.maxSeats, createdAt: daysAgo(14 - i),
    });
    for (const [j, s] of b.members.entries()) {
      await BatchMember.create({ batchId: batch.id, studentId: ids[s], createdAt: daysAgo(10 - j, i) });
    }
    for (const [j, s] of b.waitlist.entries()) {
      await BatchWaitlist.create({ batchId: batch.id, studentId: ids[s], createdAt: daysAgo(3 - j, i) });
    }
    await addPastClasses({ batchId: batch.id }, ids[b.tutor], b.pastClasses, ids, `batch${batch.id}`);

    const status = b.members.length >= b.maxSeats ? 'FULL' : `${b.maxSeats - b.members.length} free`;
    console.log(
      `Batch ${String(batch.id).padEnd(3)} ${(b.subject + ' - ' + b.classLevel).padEnd(24)} ${TUTORS[b.tutor].name.padEnd(16)} ` +
      `seats ${b.members.length}/${b.maxSeats} (${status})` +
      (b.waitlist.length ? `, waitlist: ${b.waitlist.map((s, n) => `#${n + 1} ${STUDENTS[s].name}`).join(', ')}` : '') +
      (b.pastClasses.length ? `, ${b.pastClasses.length} past classes` : '')
    );
  }

  // The tuition: post -> accepted application -> active tuition (the same chain Member 2's pages make)
  const T = TUITION;
  const startedAt = daysAgo(T.startedDaysAgo);
  const post = await TuitionPost.create({
    studentId: ids[T.student], subject: T.subject, classLevel: T.classLevel, daysPerWeek: T.daysPerWeek,
    offeredMonthlyFee: T.fee, mode: 'online', description: 'Looking for an online Mathematics tutor.',
    status: 'closed', createdAt: daysAgo(T.startedDaysAgo + 2),
  });
  const application = await TuitionApplication.create({
    postId: post.id, tutorId: ids[T.tutor], coverNote: 'I can teach online three days a week.',
    expectedFee: T.fee, status: 'accepted', createdAt: daysAgo(T.startedDaysAgo + 1),
  });
  const tuition = await ActiveTuition.create({
    postId: post.id, applicationId: application.id, studentId: ids[T.student], tutorId: ids[T.tutor],
    subject: T.subject, classLevel: T.classLevel, daysPerWeek: T.daysPerWeek, monthlyFee: T.fee,
    status: 'active', startedAt, createdAt: startedAt,
  });
  await addPastClasses({ tuitionId: tuition.id }, ids[T.tutor], T.pastClasses, ids, `tuition${tuition.id}`);
  console.log(
    `Tuition ${String(tuition.id).padEnd(3)} ${(T.subject + ' - ' + T.classLevel).padEnd(22)} ${TUTORS[T.tutor].name} with ` +
    `${STUDENTS[T.student].name}, ${T.pastClasses.length} past classes`
  );

  console.log(`\nDemo accounts (password for all: ${PASSWORD})`);
  for (const t of Object.values(TUTORS)) {
    console.log(`  Tutor    ${t.email.padEnd(26)} ${t.name}${t.verificationStatus === 'verified' ? '' : ' (not verified)'}`);
  }
  for (const s of Object.values(STUDENTS)) console.log(`  Student  ${s.email.padEnd(26)} ${s.name}`);
  await sequelize.close();
}

main().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await sequelize.close().catch(() => {});
  process.exit(1);
});
