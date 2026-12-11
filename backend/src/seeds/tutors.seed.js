const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/user.model');
const TutorProfile = require('../models/tutorProfile.model');
const Taxonomy = require('../models/taxonomy.model');
const { ROLES } = require('../constants/roles');
const { USER_STATUS } = require('../constants/userStatus');
const { COMPLETION_STATUS, APPROVAL_STATUS } = require('../constants/profileStatus');
const { TAXONOMY_TYPES } = require('../constants/taxonomyTypes');
const { QUESTIONNAIRE_VERSION } = require('../constants/questionnaire.config');

// Matches the demo password hash used by TUT001-TUT020
const DEFAULT_DEMO_PASSWORD_HASH = '$2b$10$B97FgD6L8bVISzVZdA8hrex.mXjm9hQGandRHFiHPyGPpIL/ghvqq';

const DEFAULT_SUPPORT_APPROACHES = [
  'simplify-explanation',
  'break-down-content',
  'real-world-examples',
  'increase-practice',
];
const DEFAULT_AVAILABLE_SUPPORT = [
  'explain-concepts',
  'correct-homework',
  'practice-drills',
  'study-plan',
];
const DEFAULT_ASSESSMENT_METHODS = ['after-each-session', 'weekly', 'after-each-topic'];

/**
 * 10 newly added tutor profiles (TUT021-TUT030) from danh_sach_gia_su_30_ho_so.md
 */
const NEW_TUTORS_DATA = [
  {
    code: 'TUT021',
    name: 'Nguyễn Minh Châu',
    email: 'tutor021@example.test',
    category: 'hoc-thuat',
    subjects: ['toan-hoc'],
    topics: ['toan-thcs', 'toan-thpt-dai-hoc', 'dai-so-giai-tich', 'hinh-hoc'],
    purposes: ['from-scratch', 'improve-knowledge', 'enhance-skills', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate', 'upper-intermediate'],
    targetLevels: ['basic', 'intermediate', 'upper-intermediate', 'advanced'],
    goalTags: ['improve_grades', 'expert_knowledge'],
    durations: ['1_3_months', '3_6_months', 'flexible'],
    methods: ['theory-practice', 'exercises'],
    pace: 'moderate',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['patient', 'friendly', 'disciplined'],
    materials: ['textbook', 'exercises', 'pdf'],
    interactionLevel: 'frequent-qa',
    timeBands: ['evening', 'morning'],
    weekdays: [1, 3, 5, 0],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online', 'offline', 'hybrid'],
    offlineLocations: ['tutor-home', 'learner-home', 'coffee-shop'],
    serviceAreas: ['Ninh Kiều, Cần Thơ', 'Cần Thơ'],
    travelRadiusKm: 10,
    priceRangeId: '100k_200k',
    hourlyRate: 160000,
    experienceRange: '3_5_years',
    experienceYears: 5,
    qualification: {
      title: 'Cử nhân Sư phạm Toán',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 4.9,
    introduction:
      'Xây dựng lộ trình học theo năng lực, củng cố kiến thức nền tảng và hướng dẫn giải bài tập từ cơ bản đến nâng cao. (TUT021 | Trình độ nhận dạy: Lớp 6–12 | Học vấn: Cử nhân Sư phạm Toán | Lịch dạy: Tối thứ 2, 4, 6; sáng Chủ nhật)',
  },
  {
    code: 'TUT022',
    name: 'Phạm Quốc Khánh',
    email: 'tutor022@example.test',
    category: 'ngoai-ngu',
    subjects: ['tieng-anh'],
    topics: [
      'tieng-anh-giao-tiep',
      'ngu-phap-tieng-anh',
      'tu-vung-doc-hieu',
      'speaking-noi-tu-tin',
    ],
    purposes: ['from-scratch', 'improve-knowledge', 'enhance-skills', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate', 'upper-intermediate'],
    targetLevels: ['basic', 'intermediate', 'upper-intermediate', 'advanced'],
    goalTags: ['fluent_communication', 'improve_grades'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['theory-practice', 'discussion', 'case-study'],
    pace: 'flexible',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['friendly', 'interactive', 'flexible'],
    materials: ['slides', 'video', 'exercises'],
    interactionLevel: 'continuous-two-way',
    timeBands: ['evening', 'afternoon'],
    weekdays: [1, 2, 4, 6],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online'],
    offlineLocations: [],
    serviceAreas: ['Online toàn quốc'],
    travelRadiusKm: null,
    priceRangeId: '100k_200k',
    hourlyRate: 180000,
    experienceRange: '3_5_years',
    experienceYears: 4,
    qualification: {
      title: 'Cử nhân Ngôn ngữ Anh',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 4.8,
    introduction:
      'Tập trung phát triển vốn từ vựng, ngữ pháp và phản xạ giao tiếp thông qua tình huống thực tế. (TUT022 | Trình độ nhận dạy: Lớp 6–12, tiếng Anh giao tiếp | Học vấn: Cử nhân Ngôn ngữ Anh | Lịch dạy: Tối thứ 2, 3, 5; chiều thứ 7)',
  },
  {
    code: 'TUT023',
    name: 'Trần Ngọc Bích',
    email: 'tutor023@example.test',
    category: 'hoc-thuat',
    subjects: ['vat-ly'],
    topics: ['vat-ly-thcs', 'vat-ly-thpt', 'co-hoc-nhiet-hoc', 'dien-hoc-quang-hoc'],
    purposes: ['improve-knowledge', 'enhance-skills', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate', 'upper-intermediate'],
    targetLevels: ['intermediate', 'upper-intermediate', 'advanced'],
    goalTags: ['improve_grades', 'expert_knowledge'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['theory-practice', 'exercises'],
    pace: 'moderate',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['patient', 'friendly', 'disciplined'],
    materials: ['slides', 'pdf', 'exercises'],
    interactionLevel: 'frequent-qa',
    timeBands: ['evening'],
    weekdays: [2, 4, 6],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online', 'offline', 'hybrid'],
    offlineLocations: ['tutor-home', 'learner-home', 'coffee-shop'],
    serviceAreas: ['Cái Răng, Cần Thơ', 'Cần Thơ'],
    travelRadiusKm: 10,
    priceRangeId: '100k_200k',
    hourlyRate: 150000,
    experienceRange: '3_5_years',
    experienceYears: 3,
    qualification: {
      title: 'Cử nhân Sư phạm Vật lý',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 3.9,
    introduction:
      'Giúp học viên hiểu bản chất hiện tượng, ghi nhớ công thức và vận dụng kiến thức vào bài tập. (TUT023 | Trình độ nhận dạy: Lớp 8–12 | Học vấn: Cử nhân Sư phạm Vật lý | Lịch dạy: Tối thứ 3, 5, 7)',
  },
  {
    code: 'TUT024',
    name: 'Lê Hoàng Phúc',
    email: 'tutor024@example.test',
    category: 'hoc-thuat',
    subjects: ['hoa-hoc'],
    topics: ['hoa-hoc-thcs', 'hoa-hoc-thpt', 'hoa-vo-co', 'hoa-huu-co'],
    purposes: ['improve-knowledge', 'enhance-skills', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate'],
    targetLevels: ['intermediate', 'upper-intermediate', 'advanced'],
    goalTags: ['improve_grades', 'expert_knowledge'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['theory-practice', 'exercises'],
    pace: 'moderate',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['patient', 'disciplined', 'flexible'],
    materials: ['slides', 'pdf', 'exercises'],
    interactionLevel: 'frequent-qa',
    timeBands: ['evening'],
    weekdays: [1, 3, 5],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online'],
    offlineLocations: [],
    serviceAreas: ['Online toàn quốc'],
    travelRadiusKm: null,
    priceRangeId: '100k_200k',
    hourlyRate: 140000,
    experienceRange: '1_2_years',
    experienceYears: 2,
    qualification: {
      title: 'Cử nhân Hóa học',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 4.7,
    introduction:
      'Hệ thống hóa lý thuyết theo từng chuyên đề, hướng dẫn giải bài tập và nhận biết các dạng phản ứng hóa học. (TUT024 | Trình độ nhận dạy: Lớp 8–12 | Học vấn: Cử nhân Hóa học | Lịch dạy: Tối thứ 2, 4, 6)',
  },
  {
    code: 'TUT025',
    name: 'Đặng Thùy Dương',
    email: 'tutor025@example.test',
    category: 'hoc-thuat',
    subjects: ['ngu-van'],
    topics: ['ngu-van-thcs', 'nghi-luan-van-hoc', 'on-thi-ngu-van'],
    purposes: ['improve-knowledge', 'enhance-skills', 'academic-support'],
    teachableLevels: ['basic', 'intermediate', 'upper-intermediate'],
    targetLevels: ['intermediate', 'upper-intermediate', 'advanced'],
    goalTags: ['improve_grades', 'personal_skills'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['theory-practice', 'discussion', 'exercises'],
    pace: 'slow_detailed',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['patient', 'friendly', 'inspirational'],
    materials: ['slides', 'custom-materials', 'exercises'],
    interactionLevel: 'continuous-two-way',
    timeBands: ['afternoon', 'morning'],
    weekdays: [1, 3, 5, 0],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online', 'offline', 'hybrid'],
    offlineLocations: ['tutor-home', 'learner-home', 'coffee-shop'],
    serviceAreas: ['Bình Thủy, Cần Thơ', 'Cần Thơ'],
    travelRadiusKm: 10,
    priceRangeId: '100k_200k',
    hourlyRate: 170000,
    experienceRange: '3_5_years',
    experienceYears: 4,
    qualification: {
      title: 'Cử nhân Sư phạm Ngữ văn',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 4.9,
    introduction:
      'Rèn kỹ năng đọc hiểu, phân tích tác phẩm, lập dàn ý và viết bài nghị luận rõ ràng. (TUT025 | Trình độ nhận dạy: Lớp 6–12 | Học vấn: Cử nhân Sư phạm Ngữ văn | Lịch dạy: Chiều thứ 2, 4, 6; sáng Chủ nhật)',
  },
  {
    code: 'TUT026',
    name: 'Võ Thành Long',
    email: 'tutor026@example.test',
    category: 'cong-nghe',
    subjects: ['tin-hoc', 'lap-trinh'],
    topics: ['tin-hoc-co-ban', 'python-co-ban'],
    purposes: ['from-scratch', 'enhance-skills', 'career-change', 'hobby'],
    teachableLevels: ['beginner', 'basic', 'intermediate'],
    targetLevels: ['basic', 'intermediate', 'upper-intermediate'],
    goalTags: ['real_project', 'master_tools'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['practice', 'project-based', 'theory-practice'],
    pace: 'moderate',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['patient', 'creative', 'interactive'],
    materials: ['specialized-tools', 'real-projects', 'exercises'],
    interactionLevel: 'continuous-two-way',
    timeBands: ['evening'],
    weekdays: [2, 4, 6],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online'],
    offlineLocations: [],
    serviceAreas: ['Online toàn quốc'],
    travelRadiusKm: null,
    priceRangeId: '100k_200k',
    hourlyRate: 190000,
    experienceRange: '1_2_years',
    experienceYears: 2,
    qualification: {
      title: 'Cử nhân Công nghệ thông tin',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 3.4,
    introduction:
      'Hướng dẫn tư duy lập trình, cú pháp Python và thực hành qua các bài tập nhỏ. (TUT026 | Trình độ nhận dạy: Tin học cơ bản, lập trình Python | Học vấn: Cử nhân Công nghệ thông tin | Lịch dạy: Tối thứ 3, 5, 7)',
  },
  {
    code: 'TUT027',
    name: 'Huỳnh Gia Hân',
    email: 'tutor027@example.test',
    category: 'ngoai-ngu',
    subjects: ['tieng-anh'],
    topics: ['tieng-anh-thieu-nhi', 'phat-am-chuan'],
    purposes: ['from-scratch', 'hobby', 'academic-support'],
    teachableLevels: ['beginner', 'basic'],
    targetLevels: ['basic', 'intermediate'],
    goalTags: ['fluent_communication', 'personal_skills'],
    durations: ['1_3_months', '3_6_months', 'flexible'],
    methods: ['practice', 'discussion'],
    pace: 'slow_detailed',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['friendly', 'humorous', 'creative'],
    materials: ['quiz-games', 'video', 'slides'],
    interactionLevel: 'continuous-two-way',
    timeBands: ['afternoon'],
    weekdays: [1, 3, 5],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [45, 60],
    modes: ['offline'],
    offlineLocations: ['tutor-home', 'learner-home', 'learning-center'],
    serviceAreas: ['Ninh Kiều, Cần Thơ', 'Cần Thơ'],
    travelRadiusKm: 8,
    priceRangeId: '100k_200k',
    hourlyRate: 130000,
    experienceRange: '1_2_years',
    experienceYears: 2,
    qualification: {
      title: 'Sinh viên năm cuối ngành Sư phạm Tiếng Anh',
      certType: 'other-cert',
      verified: false,
    },
    rating: 4.8,
    introduction:
      'Sử dụng hình ảnh, trò chơi và hoạt động tương tác để giúp trẻ làm quen với từ vựng và mẫu câu tiếng Anh. (TUT027 | Trình độ nhận dạy: Mầm non–tiểu học | Học vấn: Sinh viên năm cuối ngành Sư phạm Tiếng Anh | Lịch dạy: Chiều thứ 2, 4, 6)',
  },
  {
    code: 'TUT028',
    name: 'Bùi Nhật Minh',
    email: 'tutor028@example.test',
    category: 'hoc-thuat',
    subjects: ['toan-hoc'],
    topics: ['toan-tu-duy', 'toan-thcs'],
    purposes: ['from-scratch', 'enhance-skills', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate'],
    targetLevels: ['basic', 'intermediate', 'upper-intermediate'],
    goalTags: ['improve_grades', 'personal_skills'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['practice', 'exercises', 'case-study'],
    pace: 'flexible',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['creative', 'humorous', 'patient'],
    materials: ['quiz-games', 'exercises', 'custom-materials'],
    interactionLevel: 'continuous-two-way',
    timeBands: ['evening', 'morning'],
    weekdays: [2, 4, 0],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online', 'offline', 'hybrid'],
    offlineLocations: ['tutor-home', 'learner-home', 'coffee-shop'],
    serviceAreas: ['Ô Môn, Cần Thơ', 'Cần Thơ'],
    travelRadiusKm: 10,
    priceRangeId: '100k_200k',
    hourlyRate: 100000,
    experienceRange: '1_2_years',
    experienceYears: 1,
    qualification: {
      title: 'Sinh viên năm 3 ngành Toán học',
      certType: 'other-cert',
      verified: false,
    },
    rating: 4.6,
    introduction:
      'Rèn tư duy logic, khả năng phân tích và giải quyết vấn đề qua bài tập thực hành. (TUT028 | Trình độ nhận dạy: Tiểu học–lớp 9 | Học vấn: Sinh viên năm 3 ngành Toán học | Lịch dạy: Tối thứ 3, 5; sáng Chủ nhật)',
  },
  {
    code: 'TUT029',
    name: 'Mai Thanh Trúc',
    email: 'tutor029@example.test',
    category: 'hoc-thuat',
    subjects: ['sinh-hoc'],
    topics: ['sinh-hoc-pho-thong', 'di-truyen-tien-hoa', 'luyen-thi-sinh'],
    purposes: ['improve-knowledge', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate'],
    targetLevels: ['intermediate', 'upper-intermediate', 'advanced'],
    goalTags: ['improve_grades', 'expert_knowledge'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['theory-practice', 'exercises'],
    pace: 'slow_detailed',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['patient', 'friendly', 'creative'],
    materials: ['slides', 'pdf', 'exercises'],
    interactionLevel: 'frequent-qa',
    timeBands: ['evening'],
    weekdays: [1, 3, 6],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online'],
    offlineLocations: [],
    serviceAreas: ['Online toàn quốc'],
    travelRadiusKm: null,
    priceRangeId: '100k_200k',
    hourlyRate: 155000,
    experienceRange: '3_5_years',
    experienceYears: 3,
    qualification: {
      title: 'Cử nhân Sinh học',
      certType: 'bachelor-degree',
      verified: true,
    },
    rating: 3.2,
    introduction:
      'Kết hợp sơ đồ tư duy, hình ảnh minh họa và câu hỏi ôn tập để giúp học viên hệ thống kiến thức. (TUT029 | Trình độ nhận dạy: Lớp 8–12 | Học vấn: Cử nhân Sinh học | Lịch dạy: Tối thứ 2, 4, 7)',
  },
  {
    code: 'TUT030',
    name: 'Đỗ Anh Khoa',
    email: 'tutor030@example.test',
    category: 'hoc-thuat',
    subjects: ['lich-su'],
    topics: ['lich-su-viet-nam', 'lich-su-the-gioi', 'on-thi-lich-su'],
    purposes: ['improve-knowledge', 'academic-support'],
    teachableLevels: ['beginner', 'basic', 'intermediate'],
    targetLevels: ['intermediate', 'upper-intermediate'],
    goalTags: ['improve_grades', 'expert_knowledge'],
    durations: ['1_3_months', '3_6_months'],
    methods: ['theory', 'theory-practice', 'discussion'],
    pace: 'slow_detailed',
    classFormats: ['one_to_one', 'small_group'],
    styles: ['friendly', 'creative', 'inspirational'],
    materials: ['slides', 'custom-materials', 'pdf'],
    interactionLevel: 'frequent-qa',
    timeBands: ['evening'],
    weekdays: [1, 4, 6],
    maxSessionsPerWeek: '3_4',
    sessionDurationsMinutes: [60, 90],
    modes: ['online'],
    offlineLocations: [],
    serviceAreas: ['Online toàn quốc'],
    travelRadiusKm: null,
    priceRangeId: '100k_200k',
    hourlyRate: 110000,
    experienceRange: '1_2_years',
    experienceYears: 1,
    qualification: {
      title: 'Sinh viên ngành Sư phạm Lịch sử',
      certType: 'other-cert',
      verified: false,
    },
    rating: 2.8,
    introduction:
      'Hướng dẫn ghi nhớ sự kiện theo dòng thời gian, kết hợp sơ đồ và câu hỏi luyện tập. (TUT030 | Trình độ nhận dạy: Lớp 6–12 | Học vấn: Sinh viên ngành Sư phạm Lịch sử | Lịch dạy: Tối thứ 2, 5, 7)',
  },
];

/**
 * Updated test ratings for TUT001-TUT020 profiles from danh_sach_gia_su_30_ho_so.md (Section 7)
 */
const INITIAL_TUTOR_RATING_UPDATES = [
  { code: 'TUT005', email: 'tutor005@example.test', rating: 3.8 },
  { code: 'TUT008', email: 'tutor008@example.test', rating: 3.5 },
  { code: 'TUT012', email: 'tutor012@example.test', rating: 3.7 },
  { code: 'TUT017', email: 'tutor017@example.test', rating: 3.6 },
];

/**
 * Resolve a taxonomy ObjectId from preloaded map by type and slug
 */
const resolveTaxonomyId = (taxMap, type, slug) => {
  const id = taxMap.get(`${type}:${slug}`);
  if (!id) {
    throw new Error(`Missing required taxonomy in DB: type="${type}", slug="${slug}"`);
  }
  return id;
};

const resolveTaxonomyIds = (taxMap, type, slugs = []) =>
  slugs.map((slug) => resolveTaxonomyId(taxMap, type, slug));

/**
 * Build TutorProfile update payload from seed entry
 */
const buildTutorProfileData = (entry, userId, adminId, taxMap, now) => ({
  userId,
  questionnaireVersion: QUESTIONNAIRE_VERSION,
  completionStatus: COMPLETION_STATUS.COMPLETED,
  approvalStatus: APPROVAL_STATUS.APPROVED,
  rejectionReason: null,
  approvedAt: now,
  approvedBy: adminId,
  submittedAt: now,
  completedAt: now,
  expertise: {
    categoryId: resolveTaxonomyId(taxMap, TAXONOMY_TYPES.CATEGORY, entry.category),
    subjectIds: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.SUBJECT, entry.subjects),
    topicIds: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.TOPIC, entry.topics),
  },
  teachingCapabilities: {
    supportedPurposes: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.LEARNING_PURPOSE, entry.purposes),
    teachableLevels: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.LEVEL, entry.teachableLevels),
    supportedTargetLevels: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.LEVEL, entry.targetLevels),
    supportedGoalTags: entry.goalTags,
    estimatedDurationRanges: entry.durations,
    methods: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.TEACHING_METHOD, entry.methods),
    pace: entry.pace,
    classFormats: entry.classFormats,
    styles: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.TEACHING_STYLE, entry.styles),
    materials: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.LEARNING_MATERIAL, entry.materials),
    interactionLevel: resolveTaxonomyId(
      taxMap,
      TAXONOMY_TYPES.INTERACTION_LEVEL,
      entry.interactionLevel
    ),
  },
  schedulePreferences: {
    timeBands: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.TIME_BAND, entry.timeBands),
    weekdays: entry.weekdays,
    maxSessionsPerWeek: entry.maxSessionsPerWeek,
    sessionDurationsMinutes: entry.sessionDurationsMinutes,
  },
  teachingConditions: {
    modes: resolveTaxonomyIds(taxMap, TAXONOMY_TYPES.LEARNING_MODE, entry.modes),
    offlineLocations: resolveTaxonomyIds(
      taxMap,
      TAXONOMY_TYPES.OFFLINE_LOCATION,
      entry.offlineLocations
    ),
    serviceAreas: entry.serviceAreas,
    travelRadiusKm: entry.travelRadiusKm,
    priceRangeId: entry.priceRangeId,
    priceMin: entry.hourlyRate,
    priceMax: entry.hourlyRate,
    currency: 'VND',
    isNegotiable: false,
  },
  experienceRange: entry.experienceRange,
  experienceYears: entry.experienceYears,
  qualifications: [
    {
      title: entry.qualification.title,
      issuer: '',
      issueYear: null,
      credentialUrl: '',
      certificateType: resolveTaxonomyId(
        taxMap,
        TAXONOMY_TYPES.CERTIFICATE_TYPE,
        entry.qualification.certType
      ),
      verified: entry.qualification.verified,
    },
  ],
  supportApproaches: resolveTaxonomyIds(
    taxMap,
    TAXONOMY_TYPES.SUPPORT_APPROACH,
    DEFAULT_SUPPORT_APPROACHES
  ),
  availableSupport: resolveTaxonomyIds(
    taxMap,
    TAXONOMY_TYPES.SUPPORT_TYPE,
    DEFAULT_AVAILABLE_SUPPORT
  ),
  assessmentMethods: resolveTaxonomyIds(
    taxMap,
    TAXONOMY_TYPES.PROGRESS_TRACKING,
    DEFAULT_ASSESSMENT_METHODS
  ),
  introduction: entry.introduction,
  ratingSummary: {
    averageRating: entry.rating,
    reviewCount: 1,
  },
});

/**
 * Idempotently seed TUT021-TUT030 users and TutorProfile records
 */
const seedNewTutors = async () => {
  const taxonomies = await Taxonomy.find({ active: true }).select('_id type slug').lean();
  const taxMap = new Map(taxonomies.map((t) => [`${t.type}:${t.slug}`, t._id]));

  const adminUser = await User.findOne({ role: ROLES.ADMIN }).select('_id').lean();
  const adminId = adminUser ? adminUser._id : null;
  const now = new Date();

  const results = [];

  for (const entry of NEW_TUTORS_DATA) {
    let user = await User.findOne({ email: entry.email });
    let userAction = 'existing';

    if (!user) {
      user = await User.create({
        name: entry.name,
        email: entry.email,
        passwordHash: DEFAULT_DEMO_PASSWORD_HASH,
        role: ROLES.TUTOR,
        status: USER_STATUS.ACTIVE,
        phone: '',
        avatar: '',
      });
      userAction = 'created';
    }

    const profilePayload = buildTutorProfileData(entry, user._id, adminId, taxMap, now);
    const existingProfile = await TutorProfile.findOne({ userId: user._id }).select('_id').lean();

    await TutorProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: profilePayload },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    results.push({
      code: entry.code,
      name: entry.name,
      email: entry.email,
      userAction,
      profileAction: existingProfile ? 'updated' : 'created',
    });
  }

  return results;
};

/**
 * Sync updated test ratings for existing TUT001-TUT020 profiles
 */
const syncExistingTutorRatings = async () => {
  const results = [];

  for (const item of INITIAL_TUTOR_RATING_UPDATES) {
    const user = await User.findOne({ email: item.email }).select('_id name').lean();
    if (!user) {
      results.push({ code: item.code, email: item.email, status: 'user_not_found' });
      continue;
    }

    const updated = await TutorProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: { 'ratingSummary.averageRating': item.rating } },
      { returnDocument: 'after' }
    ).lean();

    results.push({
      code: item.code,
      name: user.name,
      email: item.email,
      rating: item.rating,
      status: updated ? 'updated' : 'profile_not_found',
    });
  }

  return results;
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const results = await seedNewTutors();
      console.log(`[Seed] Processed ${results.length} tutors (TUT021-TUT030):`);
      for (const r of results) {
        console.log(
          `  - ${r.code} (${r.email}): ${r.name} [user: ${r.userAction}, profile: ${r.profileAction}]`
        );
      }
      const ratingResults = await syncExistingTutorRatings();
      console.log(`[Seed] Synced ratings for ${ratingResults.length} existing tutors:`);
      for (const r of ratingResults) {
        console.log(`  - ${r.code} (${r.email}): rating=${r.rating} [${r.status}]`);
      }
      await disconnectDB();
      process.exit(0);
    } catch (error) {
      console.error('[Seed] Failed to seed tutors:', error);
      await disconnectDB().catch(() => {});
      process.exit(1);
    }
  })();
}

module.exports = {
  NEW_TUTORS_DATA,
  INITIAL_TUTOR_RATING_UPDATES,
  seedNewTutors,
  syncExistingTutorRatings,
};
