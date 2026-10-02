export interface RankingItem {
  body: string;
  category: string;
  latest: string;
  previous: string;
}

export interface FeeItem {
  particular: string;
  amount: string;
}

export interface OverviewFact {
  label: string;
  value: string;
}

export const OVERVIEW_FACTS: OverviewFact[] = [
  { label: "Institute Name", value: "National Institute of Technology, Hamirpur" },
  { label: "Also Known As", value: "NIT Hamirpur / NITH" },
  { label: "Institute Type", value: "Government (Institute of National Importance)" },
  { label: "Established", value: "1986 (as REC Hamirpur, upgraded 2002)" },
  { label: "Campus Area", value: "320 Acres in Himalayan Shivalik Foothills" },
  { label: "Location", value: "Anu Road, Hamirpur, Himachal Pradesh - 177005" },
  { label: "Mode of Admission", value: "JEE Main through JoSAA / CSAB" },
  { label: "Highest Package", value: "₹58.00 LPA (Domestic) / ₹1.73 Cr (International)" },
  { label: "Average Package (B.Tech)", value: "₹10.05 LPA" },
  { label: "Overall Placement Rate", value: "80.20% (B.Tech) / 100% (Chemical & Arch)" },
];

export const RANKINGS_DATA: { national: RankingItem[]; international: RankingItem[] } = {
  national: [
    { body: "NIRF", category: "Engineering Rankings", latest: "97 (2025)", previous: "101–150 (2024)" },
    { body: "NIRF", category: "Architecture Rankings", latest: "30 (2025)", previous: "32 (2024)" },
    { body: "India Today", category: "Top Engineering Colleges", latest: "22 (2025)", previous: "24 (2024)" },
    { body: "The Week", category: "Best Technical Universities India", latest: "31 (2023)", previous: "--" },
  ],
  international: [
    { body: "THE", category: "World University Rankings", latest: "801–1000 (2023)", previous: "--" },
    { body: "THE", category: "Asia University Rankings", latest: "201–250 (2023)", previous: "--" },
    { body: "THE", category: "Subject Rankings - Engineering", latest: "601–800 (2023)", previous: "--" },
    { body: "QS", category: "QS Asia University Rankings", latest: "741–750 (2026)", previous: "--" },
  ],
};

export const INSTITUTE_FEES: FeeItem[] = [
  { particular: "Tuition Fee (per Semester)", amount: "₹62,500" },
  { particular: "Other Institute Fees (per Semester)", amount: "₹14,600" },
  { particular: "Caution Money (One-Time, Refundable)", amount: "₹5,000" },
  { particular: "One-Time Admission & Misc Fees", amount: "₹8,000" },
  { particular: "Total Institute Fee (Semester 1)", amount: "₹90,100" },
  { particular: "Tuition Fee in Subsequent Semesters", amount: "₹77,100" },
];

export const HOSTEL_FEES: FeeItem[] = [
  { particular: "Mess Caution Money (One-Time, Refundable)", amount: "₹5,000" },
  { particular: "Hostel Seat Rent (per Semester)", amount: "₹6,000" },
  { particular: "Other Hostel Charges (per Semester)", amount: "₹200" },
  { particular: "Annual Hostel Establishment Fees", amount: "₹9,800" },
  { particular: "Mess Advance (per Semester, Adjustable)", amount: "₹25,000" },
  { particular: "Total Hostel Fee (Semester 1)", amount: "₹46,000" },
  { particular: "Hostel Fee in Subsequent Semesters", amount: "₹31,200 + Mess" },
];

export const FEE_WAIVERS = [
  {
    category: "SC / ST / PwD Students",
    waiver: "100% Tuition Fee Exemption",
    details: "All SC, ST, and PwD students receive a 100% waiver on tuition fees. Only non-tuition institute charges apply.",
  },
  {
    category: "Family Income < ₹1,00,000 per annum",
    waiver: "100% Tuition Fee Remission",
    details: "General, EWS, and OBC students whose parental family income is less than ₹1 Lakh per year get a 100% tuition waiver.",
  },
  {
    category: "Family Income between ₹1,00,000 and ₹5,00,000",
    waiver: "66.67% (2/3rd) Tuition Fee Remission",
    details: "Students in this bracket pay only 1/3rd of the tuition fee (₹20,833 per semester instead of ₹62,500).",
  },
];

export const TOP_RECRUITERS = [
  "Google", "Microsoft", "Amazon", "Nvidia", "Samsung", "Qualcomm",
  "Texas Instruments", "Intel", "Oracle", "IBM", "Infosys", "Wipro",
  "TCS", "Capgemini", "L&T", "Maruti Suzuki", "Tata Motors", "Ashok Leyland",
  "Hero MotoCorp", "Vedanta", "Reliance Industries", "Deloitte", "Wells Fargo",
  "Goldman Sachs", "Adobe", "Flipkart"
];

export const CONNECTIVITY_INFO = [
  {
    title: "By Air (Flight)",
    desc: "Gaggal Airport (Kangra/Dharamshala) is roughly 85 km from the campus, with daily flights from New Delhi. Alternatively, Chandigarh International Airport (IXC) is approximately 210 km away with nationwide connectivity.",
  },
  {
    title: "By Train (Railways)",
    desc: "The nearest broad-gauge railway station is Una Himachal (UHL), located 80 km away. It is directly connected to New Delhi via the Vande Bharat Express and Jan Shatabdi. Pathankot / Chakki Bank station is another railhead at 140 km.",
  },
  {
    title: "By Road (Bus / Taxi)",
    desc: "Hamirpur is well-connected by National Highway 103 and State Highways. Regular HRTC AC Volvo and deluxe buses run between Hamirpur ISBT (4 km from campus) and Delhi ISBT Kashmiri Gate, Chandigarh Sector 43, Shimla, and Dharamshala.",
  },
];

export const COLLEGE_FAQS = [
  {
    q: "What was the NIT Hamirpur closing rank for Computer Science (CSE)?",
    a: "For General category Other State (OS) candidates, the JoSAA Round 1 closing rank for CSE was around 10,724 and Round 5 closed at 12,236, extending up to 14,351 in CSAB Special Round 2. For Home State (HS) candidates, CSE closed at 28,278 in JoSAA Round 5 and 29,358 in CSAB.",
  },
  {
    q: "What is the highest and average package at NIT Hamirpur?",
    a: "In the latest placement season, the highest domestic package reached ₹58.00 LPA (in CSE & Dual Degree), while international offers have reached ₹1.73 Crore. The overall B.Tech average package stood at ₹10.05 LPA, with CSE averaging ₹17.62 LPA and Dual Degree ECE averaging ₹18.41 LPA.",
  },
  {
    q: "How does the Home State quota work for NIT Hamirpur?",
    a: "50% of the total B.Tech and Dual Degree seats are reserved for students who completed their Class 12th from Himachal Pradesh (Home State quota). The remaining 50% are allocated to students from all other states and union territories (Other State quota).",
  },
  {
    q: "What is the fee structure for B.Tech at NIT Hamirpur?",
    a: "The first semester institute fee is ₹90,100 (including ₹62,500 tuition fee, ₹14,600 other semester fees, and ₹13,000 one-time charges and refundable caution money). First semester hostel fee is ₹46,000 (including ₹25,000 mess advance and ₹5,000 refundable caution deposit).",
  },
  {
    q: "Are there tuition fee waivers at NIT Hamirpur?",
    a: "Yes. SC, ST, and PwD candidates receive a 100% tuition waiver. General, EWS, and OBC candidates whose annual family income is below ₹1 Lakh get a 100% tuition fee waiver. Candidates with income between ₹1 Lakh and ₹5 Lakhs receive a 2/3rd (66.67%) tuition fee remission.",
  },
  {
    q: "What are the admission channels for NIT Hamirpur?",
    a: "Admissions to 4-year B.Tech and 5-year Dual Degree programs are conducted solely through JEE Main CRL/Category ranks via JoSAA and CSAB counselling. B.Arch admission requires JEE Main Paper 2. International students can apply through the DASA / CIWG scheme, and M.Tech admissions happen via CCMT (GATE).",
  },
  {
    q: "Which branches have the best placements at NIT Hamirpur?",
    a: "Computer Science and Engineering (CSE) leads with an average CTC of ₹17.62 LPA and highest package of ₹58 LPA. Mathematics & Computing (M&C) averages ₹12.22 LPA. Dual Degree ECE averaged ₹18.41 LPA. Chemical Engineering and Architecture recorded 100% placement rates, and Mechanical Engineering achieved a 98.06% placement rate.",
  },
  {
    q: "What is the campus size and hostel facility like at NITH?",
    a: "NIT Hamirpur spans over 320 acres in the picturesque pine-covered Shivalik foothills. It features separate multi-storey hostels for boys (Himadri, Himgiri, Shivalik, Kailash, Neelkanth) and girls (Parvati, Ambika, Manimahesh), fully equipped with high-speed WiFi, gym, reading rooms, indoor sports, and hygienic mess facilities.",
  },
];
