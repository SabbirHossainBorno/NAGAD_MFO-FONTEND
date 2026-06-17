// /constants/MerchantConstants.js
// This file contains all static data for merchant application

// ─── Division → District Mapping ─────────────────────────────────────────────
export const divisionDistrictMap = {
  'Barisal':    ['Barguna', 'Barisal', 'Bhola', 'Jhalokathi', 'Patuakhali', 'Perojpur'],
  'Chittagong': ['Bandarban', 'Brahmanbaria', 'Chandpur', 'Chittagong', 'Comilla', "Cox'S Bazar", 'Feni', 'Khagrachari', 'Lakshmipur', 'Noakhali', 'Rangamati'],
  'Dhaka':      ['Dhaka', 'Faridpur', 'Gazipur', 'Gopalganj', 'Jamalpur', 'Kishoreganj', 'Madaripur', 'Manikganj', 'Munshiganj', 'Mymensingh', 'Narayanganj', 'Narshingdi', 'Netrokona', 'Rajbari', 'Shariatpur', 'Sherpur', 'Tangail'],
  'Khulna':     ['Bagerhat', 'Chuadanga', 'Jessore', 'Jhenaidah', 'Khulna', 'Kushtia', 'Magura', 'Meherpur', 'Narail', 'Satkhira'],
  'Rajshahi':   ['Bogra', 'C. Nawabganj', 'Joypurhat', 'Naogaon', 'Natore', 'Pabna', 'Rajshahi', 'Serajganj'],
  'Rangpur':    ['Dinajpur', 'Gaibandha', 'Kurigram', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Rangpur', 'Thakurgaon'],
  'Sylhet':     ['Habiganj', 'Moulvibazar', 'Sunamganj', 'Sylhet'],
};

// ─── District → Thana/Upazila Mapping ────────────────────────────────────────
// Generated from official Bangladesh thana data (564 thanas across 67 districts)
export const districtThanaMap = {
  // ── Barisal Division ──
  'Barguna':       ['Amtali', 'Bamna', 'Barguna Sadar', 'Betagi', 'Patharghata', 'Taltali'],
  'Barisal':       ['Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Barisal Sadar', 'Dumki', 'Gouranadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Uzirpur'],
  'Bhola':         ['Bhola Sadar', 'Borhanuddin', 'Charfassion', 'Daulatkhan', 'Lalmohan', 'Monpura', 'Tazumuddin'],
  'Jhalokathi':    ['Jhalokathi Sadar', 'Kathalia', 'Nalchity', 'Rajapur'],
  'Patuakhali':    ['Barguna Sadar', 'Bauphal', 'Dashmina', 'Dumki', 'Galachipa', 'Kalapara', 'Mirjaganj', 'Patuakhali Sadar', 'Rangabali'],
  'Perojpur':      ['Bhandaria', 'Kawkhali', 'Morrelgan', 'Mothbaria', 'Nazirpur', 'Nesarabad', 'Perojpur Sadar', 'Zianagar'],

  // ── Chittagong Division ──
  'Bandarban':     ['Alikadam', 'Bandarban Sadar', 'Lama', 'Naikhyongchari', 'Ramu', 'Rowangchari', 'Ruma', 'Thanchi'],
  'Brahmanbaria':  ['Akhaura', 'Ashuganj', 'B.Baria Sadar', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'],
  'Chandpur':      ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab (Dakshin)', 'Matlab (Uttar)', 'Shahrasti'],
  'Chittagong':    ['Anwara', 'Baijid Bostami', 'Bakolia', 'Banskhali', 'Boalkhali', 'Chandanish', 'Chandgaon', 'Chittagong Port', 'Doublemooring', 'Fatikchari', 'Hali Shohor', 'Hathazari', 'Kornafuli', 'Kotwali', 'Kulshi', 'Lohagara', 'Mirsharai', 'Pahartali', 'Panchlaish', 'Patiya', 'Potenga', 'Rangunia', 'Raojan', 'Sandwip', 'Satkania', 'Sitakunda'],
  'Comilla':       ['Adarsa Sadar', 'Barura', 'Brahmanpara', 'Burichong', 'Chandina', 'Chouddagram', 'Comilla Sadar', 'Comilla Sadar Daksin', 'Daudkandi', 'Debidwar', 'Homna', 'Laksham', 'Meghna', 'Monohorganj', 'Muradnagar', 'Nangalkot', 'Titas'],
  "Cox'S Bazar":   ['Chakoria', 'Chokbazar', "Cox'S Bazar Sadar", 'Kutubdia', 'Moheskhali', 'Pekua', 'Ramu', 'Teknaf', 'Ukhiya'],
  'Feni':          ['Chhagalniya', 'Daganbhuiyan', 'Feni Sadar', 'Fulgazi', 'Porshuram', 'Sonagazi'],
  'Khagrachari':   ['Dighinala', 'Khagrachari Sadar', 'Laxmichari', 'Mahalchari', 'Manikchari', 'Matiranga', 'Panchari', 'Ramgarh'],
  'Lakshmipur':    ['Komol Nagar', 'Laxmipur Sadar', 'Raipur', 'Ramganj', 'Ramgati'],
  'Noakhali':      ['Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabir Hat', 'Noakhali Sadar', 'Senbag', 'Sonaimuri', 'Subarna Char'],
  'Rangamati':     ['Baghaichari', 'Barkal', 'Belaichari', 'Juraichari', 'Kaptai', 'Kaukhali', 'Langadu', 'Nanniarchar', 'Rajosthali', 'Rangamati Sadar'],

  // ── Dhaka Division ──
  'Dhaka':         ['Adabor', 'Airport', 'Badda', 'Banani', 'Bangshal', 'Cantonment', 'Chackbazar', 'Darussalam', 'Daskhinkhan', 'Demra', 'Dhamrai', 'Dhanmondi', 'Dohar', 'Gandaria', 'Gulshan', 'Hazaribag', 'Jatrabari', 'Kadomtoli', 'Kafrul', 'Kalabagan', 'Kamrangirchar', 'Keraniganj', 'Khilgaon', 'Khilkhet', 'Kotwali (Dhaka)', 'Lalbag', 'Mirpur Model', 'Mohammadpur', 'Motijheel', 'Mugda', 'Nawabganj', 'New Market', 'Pallabi', 'Paltan', 'Ramna Model', 'Rampura', 'Sabujbag', 'Savar', 'Shah Ali', 'Shahbag', 'Sherebanglanagar', 'Shyampur', 'Singair', 'Sutrapur', 'Tejgaon', 'Turag', 'Uttara Model', 'Uttarkhan', 'Wari'],
  'Faridpur':      ['Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Faridpur Sadar', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'],
  'Gazipur':       ['Gazipur Sadar', 'Kaliakoir', 'Kaliganj', 'Kapasia', 'Sreepur'],
  'Gopalganj':     ['Gopalganj Sadar', 'Kasiani', 'Kotwalipara', 'Muksudpur', 'Tungipara'],
  'Jamalpur':      ['Bakshiganj', 'Dewanganj', 'Islampur', 'Jamalpur Sadar', 'Madarganj', 'Melendah', 'Sarishabari'],
  'Kishoreganj':   ['Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kishoreganj Sadar', 'Kuliarchar', 'Mithamoin', 'Nikli', 'Pakundia', 'Tarail'],
  'Madaripur':     ['Kalkini', 'Madaripur Sadar', 'Rajoir', 'Shibchar'],
  'Manikganj':     ['Daulatpur', 'Ghior', 'Harirampur', 'Manikganj Sadar', 'Saturia', 'Shivalaya', 'Singair'],
  'Munshiganj':    ['Gazaria', 'Lauhajong', 'Munshiganj Sadar', 'Sirajdikhan', 'Sreenagar', 'Tongibari'],
  'Mymensingh':    ['Bhaluka', 'Dhobaura', 'Fulbaria', 'Gaffargaon', 'Gouripur', 'Haluaghat', 'Ishwarganj', 'Muktagacha', 'Mymensingh Sadar', 'Nandail', 'Phulpur', 'Tarakanda', 'Trishal'],
  'Narayanganj':   ['Araihazar', 'Bandar', 'Narayanganj Sadar', 'Rupganj', 'Sonargaon'],
  'Narshingdi':    ['Belabo', 'Monohardi', 'Narshingdi Sadar', 'Palash', 'Raipura', 'Shibpur'],
  'Netrokona':     ['Atpara', 'Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Khaliajuri', 'Madan', 'Mohanganj', 'Netrakona Sadar', 'Purbadhala'],
  'Rajbari':       ['Baliakandi', 'Goalanda', 'Kalukhali', 'Pangsha', 'Rajbari Sadar'],
  'Shariatpur':    ['Bhedarganj', 'Damuddya', 'Goshairhat', 'Janjira', 'Naria', 'Shariatpur Sadar'],
  'Sherpur':       ['Jhenaigati', 'Nakla', 'Nalitabari', 'Sherpur Sadar', 'Sreebordi'],
  'Tangail':       ['Basail', 'Bhuapur', 'Delduar', 'Dhanbari', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Shakhipur', 'Tangail Sadar'],

  // ── Khulna Division ──
  'Bagerhat':      ['Bagerhat Sadar', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Mongla', 'Morrelgan', 'Rampal', 'Sharankhola'],
  'Chuadanga':     ['Alamdanga', 'Chuadanga Sadar', 'Damurhuda', 'Jibannagar'],
  'Jessore':       ['Abhoynagar', 'Bagherpara', 'Chowgacha', 'Jessore Sadar', 'Jhikargacha', 'Keshabpur', 'Monirampur', 'Sarsha'],
  'Jhenaidah':     ['Harinakunda', 'Jhenaidah Sadar', 'Kaliganj Jhenaidah', 'Kotchandpur', 'Moheshpur', 'Shailkupa'],
  'Khulna':        ['Batiaghata', 'Dacope', 'Daulatpur', 'Dighalia', 'Dumuria', 'Khalishpur', 'Khanjahan Ali', 'Koira', 'Kotwali Khulna', 'Paikgacha', 'Phultala', 'Rupsa', 'Sonadangha', 'Terokhada'],
  'Kushtia':       ['Bheramara', 'Daulatpur', 'Khoksha', 'Kumarkhali', 'Kushtia Sadar', 'Mirpur'],
  'Magura':        ['Magura Sadar', 'Mohammadpur', 'Salikha', 'Sreepur Magura'],
  'Meherpur':      ['Gangni', 'Meherpur Sadar', 'Mujib Nagar'],
  'Narail':        ['Dighalia', 'Kalia', 'Lohagara Narail', 'Narail Sadar'],
  'Satkhira':      ['Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj Satkhira', 'Satkhira Sadar', 'Shyamnagar', 'Tala'],

  // ── Rajshahi Division ──
  'Bogra':         ['Adamdighi', 'Bogra Sadar', 'Dhunot', 'Dhupchancia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shajhanpur', 'Sherpur', 'Shibganj', 'Sonatala'],
  'C. Nawabganj':  ['Bholahat', 'C. Nawabganj Sadar', 'Gomostapur', 'Nachol', 'Shibganj C. Nawabganj'],
  'Joypurhat':     ['Akkelpur', 'Joypurhat Sadar', 'Kalai', 'Khetlal', 'Panchbibi'],
  'Naogaon':       ['Atrai', 'Badalgachi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Naogaon Sadar', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Shapahar'],
  'Natore':        ['Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Naldanga', 'Natore Sadar', 'Singra'],
  'Pabna':         ['Atghoria', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Ishwardi', 'Pabna Sadar', 'Santhia', 'Sujanagar'],
  'Rajshahi':      ['Bagha', 'Bagmara', 'Boalia Model', 'Charghat', 'Durgapur Rajshahi', 'Godagari', 'Mohanpur', 'Motihar', 'Paba', 'Puthia', 'Rajpara', 'Shahmokhdum', 'Tanore'],
  'Serajganj':     ['Belkuchi', 'Chowhali', 'Kamarkhand', 'Kazipur', 'Raiganj', 'Serajganj Sadar', 'Shahzadpur', 'Tarash', 'Ullapara'],

  // ── Rangpur Division ──
  'Dinajpur':      ['Birampur', 'Birganj', 'Birol', 'Bochaganj', 'Chirirbandar', 'Dinajpur Sadar', 'Fulbari Dinajpur', 'Ghoraghat', 'Hakimpur', 'Kaharol', 'Khanshama', 'Nawabganj Dinajpur', 'Parbatipur'],
  'Gaibandha':     ['Fulchari', 'Gaibandha Sadar', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghata', 'Sundarganj'],
  'Kurigram':      ['Bhurungamari', 'Chilmari', 'Fulbari Kurigram', 'Kurigram Sadar', 'Nageswari', 'Rajarhat', 'Rajibpur', 'Rowmari', 'Ulipur'],
  'Lalmonirhat':   ['Aditmari', 'Bogra', 'Hatibandha', 'Kaliganj', 'Lalmonirhat Sadar', 'Patgram'],
  'Nilphamari':    ['Dimla', 'Domar', 'Jaldhaka', 'Khanshama', 'Kishoreganj', 'Nilphamari Sadar', 'Sayedpur'],
  'Panchagarh':    ['Atwari', 'Boda', 'Debiganj', 'Panchagarh Sadar', 'Tetulia'],
  'Rangpur':       ['Badarganj', 'Gangachara', 'Kaunia', 'Mithapukur', 'Pirgacha', 'Pirganj Rangpur', 'Rangpur Sadar', 'Taraganj'],
  'Thakurgaon':    ['Baliadangi', 'Haripur', 'Pirganj Thakurgaon', 'Ranisankail', 'Thakurgaon Sadar'],

  // ── Sylhet Division ──
  'Habiganj':      ['Azmiriganj', 'Bahubal', 'Baniachong', 'Chunarughat', 'Habiganj Sadar', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Sayestaganj'],
  'Moulvibazar':   ['Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Moulvibazar Sadar', 'Rajnagar', 'Sreemangal'],
  'Sunamganj':     ['Biswamvarpur', 'Chatak', 'Dakhin Sunamganj', 'Derai', 'Dharmapasha', 'Doarabazar', 'Jagannathpur', 'Jamalganj', 'Mohanganj', 'Sulla', 'Sunamganj Sadar', 'Tahirpur'],
  'Sylhet':        ['Balaganj', 'Beanibazar', 'Biswanath', 'Companiganj', 'Dakshin Surma', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jointiapur', 'Kanaighat', 'Osmaninagar', 'Sylhet Sadar', 'Zakiganj'],
};

// ─── Helper: get thanas for a district ───────────────────────────────────────
export const getThanas = (district) => districtThanaMap[district] ?? [];

// ─── Bank List (Only AB Bank) ─────────────────────────────────────────────────
export const bankList = [
  { id: 63, bankCode: '020', bankName: 'AB BANK LTD.' },
];

// ─── Bank → District → Branch Mapping (Only AB Bank - Jessore District) ──────
export const bankDistrictBranchMap = {
  'AB BANK LTD.': {
    'JESSORE': [
      { branchCode: '020410283', branchName: 'BENAPOLE', routingNo: '020410283' },
      { branchCode: '020410946', branchName: 'JESSORE', routingNo: '020410946' },
      { branchCode: '020411095', branchName: 'JHIKARGACHA', routingNo: '020411095' },
    ],
  },
};

// ─── Helper: get bank names list (for dropdowns) ─────────────────────────────
export const bankNames = bankList.map((b) => b.bankName);

// ─── Helper: get districts for a bank ────────────────────────────────────────
export const getBankDistricts = (bankName) => Object.keys(bankDistrictBranchMap[bankName] ?? {});

// ─── Helper: get branches for a bank + district ──────────────────────────────
export const getBankBranches = (bankName, district) => bankDistrictBranchMap[bankName]?.[district] ?? [];

// ─── MNO Options ─────────────────────────────────────────────────────────────
export const mnoOptions = [
  { value: 'Grameenphone', prefixes: ['017', '013'] },
  { value: 'Banglalink',   prefixes: ['019', '014'] },
  { value: 'Robi',         prefixes: ['018'] },
  { value: 'Airtel',       prefixes: ['016'] },
  { value: 'Teletalk',     prefixes: ['015'] },
];

// ─── Basic Options ────────────────────────────────────────────────────────────
export const organizationTypes    = ['Proprietorship', 'Partnership', 'Limited Company', 'Others'];
export const relationshipOptions  = ['Ownership', 'Partnership', 'Employee', 'Other'];
export const nationalityOptions   = ['Bangladeshi'];
export const genderOptions        = ['Male', 'Female', 'Other'];
export const incomeSourceOptions  = ['Service', 'Business', 'Other'];
export const residentStatusOptions = ['Resident', 'Non-Resident'];
export const idTypeOptions        = ['National ID']; //export const idTypeOptions        = ['National ID', 'Passport', 'Driving License'];

// ─── Merchant Options ─────────────────────────────────────────────────────────
export const merchantTypeOptions = [
  'Disbursement Partner',
  'Small Merchant',
  'Big Merchant',
  'Biller',
  //'E-Commerce',
  //'Remittance Partner',
  //'Recharge Partner',
];

export const aggregatorOptions = [
  'Exim Bank Aggregator | MA033790',
  'IFIC BANK AGGREGATOR | MA049410',
  'National Bank Aggregator | MA052872',
  'Padma Bank Aggregator | MA056823',
  'AB Bank Limited | MA059862',
  'Rajshahi KrishiUnnayan Bank Agggregator | MA076479',
  'Meghna Bank Limited Aggregator | MA079658',
  'Southeast Bank Aggregator | MA083789',
  'Daraz Aggregator | MA087605',
  'Jamuna Bank Limited Aggregator | MA092061',
  'Sheba S Manager Aggregator | MA093597',
  'TL Transport Limited | MA107291',
];

// ─── Document Types ───────────────────────────────────────────────────────────
export const documentTypes = [
  'Passport', 'Driving License', 'Trade License', 'TIN',
  'Birth Certificate', 'VAT Registration', 'Signature',
  'Logo', 'Shop Rent Receipt', 'Ownership Document', 'Incorporation Certificate',
  'Co-Operative Certificate', 'Memorandum Of Articles',
  "Chairman/Commissioner's Certificate", 'Other',
];

// ─── Payment Services ─────────────────────────────────────────────────────────
export const paymentServicesList = [
  //'Transfer money of Customer',
  //'G2C through API',
  //'Online Payment',
  //'Recharge via Bank',
  //'Bulk Mobile Recharge',
  //'M2C Disbursement',
  //'Remittance Disbursement',
  //'Donation',
  //'M2C Loan Disbursement',
  'QR/Merchant Pay',
  //'Bill Payment of Agent',
  //'Recharge via Card',
  //'Bill Payment of Customer',
  //'Zakat',
  //'EMI payment of Customer',
  //'Transfer money of Agent',
  //'EMI payment of Agent',
  //'Recharge via Card - MPGS',
];

// ─── Business Categories ──────────────────────────────────────────────────────
export const businessCategories = [
  'Retail Trade', 'Manufacturing', 'Digital Service', 'Wholesale',
  'Life Style', 'Hotel & Restaurant', 'Tours & Travels',
  'Electronics & Household products', 'Transport & Vehicle', 'Miscellaneous',
];

// ─── Category Codes ───────────────────────────────────────────────────────────
export const categoryCodesList = [
  'Tile Settings Contractors', 'Carpentry Contractors', 'Roofing - Contractors',
  'Sheet Metal Work - Contractors', 'Siding - Contractors', 'Contractors Concrete Work',
  'Contractors Special Trade, Not Elsewhere Classified',
  'Miscellaneous Publishing and Printing',
  'Typesetting, Plate Making, & Related Services',
  'Specialty Cleaning, Polishing, and Sanitation Preparations',
  'Local/Suburban Commuter Passenger Transportation', 'Passenger Railways',
  'Ambulance Services', 'Taxicabs and Limousines',
  'Bus Lines, Including Charters, Tour Buses', 'Tour Buses',
  'Delivery Services Local', 'Freight Carriers', 'Motor Freight Carriers',
  'Moving and Storage Companies', 'Trucking – Local/Long Distance',
  'Courier Services – Air or Ground', 'Fright Forwarders', 'Storage',
  'Warehousing, Public', 'Cruise Lines', 'Steamship Lines',
  'Boat Rentals and Leases', 'Marinas, Marine Service, and Supplies',
  'Airlines, Air Carriers (not listed elsewhere)', 'Airports, Airport Terminals',
  'Flying Fields',
];

// ─── Settlement Services ──────────────────────────────────────────────────────
export const settlementServicesList = [
  //'M2M Settlement',
  //'M2M Disbursement Send',
  //'DSO Settlement',
  'Uddokta Cash Out',
  'Bank Settlement',
];

// ─── Settlement Periods ───────────────────────────────────────────────────────
export const settlementPeriods = ['Daily', 'Weekly', 'Half-Monthly', 'Monthly', 'Manual'];

// ─── Recharge Options ─────────────────────────────────────────────────────────
export const rechargeOptionsList = [
  'B2M through DSO',
  'Uddokta Cash In',
  'M2M Recharge',
  'Lifting through Bank',
];

// ─── Time Options ─────────────────────────────────────────────────────────────
export const hourOptions   = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
export const minuteOptions = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));