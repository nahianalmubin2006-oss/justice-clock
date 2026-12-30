import { CaseStatus, DatabaseCase, DatePrecision, District, TimelineStage } from '../types';

/**
 * Nationally reported rape cases, researched from news coverage on RESEARCHED_ON.
 *
 * Rules for this file:
 * - Never name or identify a victim, and do not link to pages whose address contains the name.
 * - Do not name accused people. Say "alleged" unless a court has convicted.
 * - Leave a date out (null) when reports disagree or do not give it.
 * Cases are imported as unverified drafts. An admin reads the sources before publishing.
 */
export const RESEARCHED_ON = '2026-12-30';

interface ResearchedCase {
  id: string;
  titleEn: string;
  titleBn: string;
  date: string;
  precision?: DatePrecision;
  dateNote?: string;
  filed: string | null;
  district: District;
  place: string;
  court: string | null;
  status: CaseStatus;
  events?: [TimelineStage, string][];
  summaryEn: string;
  summaryBn: string;
  sources: [publisher: string, url: string][];
}

const CASES: ResearchedCase[] = [
  {
    id: 'JC-BD-2026-12A',
    titleEn: 'Alleged gang rape and killing of a woman, Nandail, Mymensingh',
    titleBn: 'নান্দাইলে নারীকে দলবদ্ধ ধর্ষণ ও হত্যার অভিযোগ, ময়মনসিংহ',
    date: '2026-12-06',
    dateNote: 'The day the body was found.',
    filed: '2026-12-07',
    district: 'mymensingh',
    place: 'Nandail, Mymensingh',
    court: null,
    status: 'investigation',
    summaryEn:
      'A woman was found dead beside a road. The Police Bureau of Investigation said she had been gang-raped and killed, and arrested four people. No charges in court had been reported when this was researched.',
    summaryBn:
      'রাস্তার পাশে এক নারীর মরদেহ পাওয়া যায়। পিবিআই জানায়, তাঁকে দলবদ্ধ ধর্ষণের পর হত্যা করা হয়েছে এবং চারজনকে গ্রেপ্তার করা হয়েছে। তথ্য সংগ্রহের সময় পর্যন্ত আদালতে অভিযোগ গঠনের খবর পাওয়া যায়নি।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/crime-justice/news/woman-found-dead-nandail-roadside-was-gang-raped-murdered-pbi-4355971'],
      ['UNB', 'https://unb.com.bd/category/Bangladesh/woman-gang-raped-killed-in-mymensingh-4-held/202308'],
    ],
  },
  {
    id: 'JC-BD-2026-10A',
    titleEn: 'Alleged gang rape and spreading of video, Kabirhat, Noakhali',
    titleBn: 'কবিরহাটে দলবদ্ধ ধর্ষণ ও ভিডিও ছড়ানোর অভিযোগ, নোয়াখালী',
    date: '2026-10-20',
    filed: null,
    district: 'chattogram',
    place: 'Kabirhat, Noakhali',
    court: null,
    status: 'investigation',
    summaryEn:
      'A young woman was allegedly gang-raped and a video was spread online. One suspect was arrested in late December 2026 and police said they were looking for others.',
    summaryBn:
      'এক তরুণীকে দলবদ্ধ ধর্ষণ ও ভিডিও অনলাইনে ছড়ানোর অভিযোগ ওঠে। ২০২৬ সালের ডিসেম্বরের শেষে একজন সন্দেহভাজন গ্রেপ্তার হন; পুলিশ জানায়, অন্যদের খোঁজা হচ্ছে।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/crime-justice/news/gang-rape-accused-arrested-lakshmipur-4370846'],
    ],
  },
  {
    id: 'JC-BD-2026-05B',
    titleEn: 'Rape of a four-year-old child, Bakalia, Chattogram',
    titleBn: 'বাকলিয়ায় চার বছরের শিশু ধর্ষণ, চট্টগ্রাম',
    date: '2026-05-21',
    filed: '2026-05-22',
    district: 'chattogram',
    place: 'Bakalia, Chattogram',
    court: 'Child violence prevention tribunal, Chattogram',
    status: 'judgment',
    events: [['trial', '2026-06-09'], ['judgment', '2026-06-17']],
    summaryEn:
      'Large crowds clashed with police on the day of the incident. The tribunal sentenced one man to life imprisonment within a month. The family’s lawyer said they would appeal for a heavier sentence.',
    summaryBn:
      'ঘটনার দিন পুলিশের সঙ্গে বিপুলসংখ্যক মানুষের সংঘর্ষ হয়। এক মাসের মধ্যে ট্রাইব্যুনাল একজনকে যাবজ্জীবন কারাদণ্ড দেন। পরিবারের আইনজীবী সাজা বাড়াতে আপিলের কথা জানান।',
    sources: [
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/crime-and-law/ctiylrz7ga'],
      ['UNB', 'https://unb.com.bd/category/Bangladesh/ctg-child-rape-lone-accused-gets-life-in-prison/188462'],
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/court/412901/court-ends-child-rape-trial-in-8-working-days'],
    ],
  },
  {
    id: 'JC-BD-2026-05A',
    titleEn: 'Rape and murder of a child, Pallabi, Dhaka',
    titleBn: 'পল্লবীতে শিশু ধর্ষণ ও হত্যা, ঢাকা',
    date: '2026-05-19',
    filed: '2026-05-20',
    district: 'dhaka',
    place: 'Pallabi, Dhaka',
    court: 'High Court Division (after a Dhaka tribunal)',
    status: 'judgment',
    events: [['judgment', '2026-06-07'], ['appeal', '2026-11-17']],
    summaryEn:
      'The case led to protests across the country. A tribunal sentenced two people to death 19 days after the incident. On appeal, the High Court upheld one death sentence and acquitted the other person.',
    summaryBn:
      'ঘটনাটি নিয়ে সারা দেশে প্রতিবাদ হয়। ঘটনার ১৯ দিনের মাথায় ট্রাইব্যুনাল দুজনকে মৃত্যুদণ্ড দেন। আপিলে হাইকোর্ট একজনের মৃত্যুদণ্ড বহাল রাখেন এবং অন্যজনকে খালাস দেন।',
    sources: [
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/court/424845/high-court-begins-hearing-verdict-in-pallabi-child'],
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/crime-and-law/95j0esfh8s'],
    ],
  },
  {
    id: 'JC-BD-2026-02A',
    titleEn: 'Alleged gang rape and later killing of a teenage girl, Narsingdi',
    titleBn: 'কিশোরীকে দলবদ্ধ ধর্ষণের অভিযোগ ও পরে হত্যা, নরসিংদী',
    date: '2026-02-01',
    precision: 'month',
    dateNote: 'Police place the alleged rape in the first half of February 2026.',
    filed: '2026-02-26',
    district: 'dhaka',
    place: 'Narsingdi',
    court: null,
    status: 'investigation',
    summaryEn:
      'A teenage girl was found dead in late February, about two weeks after an alleged gang rape. Police later said a family member, not the rape suspects, had killed her. No verdict had been reported when this was researched.',
    summaryBn:
      'দলবদ্ধ ধর্ষণের অভিযোগের প্রায় দুই সপ্তাহ পর ফেব্রুয়ারির শেষে এক কিশোরীর মরদেহ পাওয়া যায়। পরে পুলিশ জানায়, ধর্ষণে সন্দেহভাজনরা নয়, পরিবারের এক সদস্য তাকে হত্যা করেছেন। তথ্য সংগ্রহের সময় পর্যন্ত রায়ের খবর পাওয়া যায়নি।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/crime-justice/news/5-held-over-narsingdi-girl-rape-murder-4116731'],
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/nation/404922/police-stepfather-staged-abduction-after-killing'],
    ],
  },
  {
    id: 'JC-BD-2025-09A',
    titleEn: 'Alleged gang rape of a schoolgirl, Khagrachhari',
    titleBn: 'স্কুলছাত্রীকে দলবদ্ধ ধর্ষণের অভিযোগ, খাগড়াছড়ি',
    date: '2025-09-23',
    filed: '2025-09-24',
    district: 'chattogram',
    place: 'Khagrachhari',
    court: null,
    status: 'unverified',
    summaryEn:
      'The allegation led to road blockades and violence in which three people died. A medical board reported no sign of rape, and the civil surgeon said the court must decide the truth. We found no later report on the case.',
    summaryBn:
      'অভিযোগের পর সড়ক অবরোধ ও সহিংসতায় তিনজন নিহত হন। মেডিকেল বোর্ড ধর্ষণের আলামত পায়নি বলে জানায়; সিভিল সার্জন বলেন, সত্য নির্ধারণ করবেন আদালত। মামলার পরবর্তী কোনো খবর আমরা পাইনি।',
    sources: [
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/crime-and-law/2z85hits6m'],
      ['Prothom Alo', 'https://www.prothomalo.com/bangladesh/district/wus73ianed'],
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/news/police-file-three-cases-over-khagrachhari-violence-4000096'],
    ],
  },
  {
    id: 'JC-BD-2025-06B',
    titleEn: 'Alleged rape and spreading of video, Muradnagar, Cumilla',
    titleBn: 'মুরাদনগরে ধর্ষণ ও ভিডিও ছড়ানোর অভিযোগ, কুমিল্লা',
    date: '2025-06-26',
    filed: null,
    district: 'chattogram',
    place: 'Muradnagar, Cumilla',
    court: null,
    status: 'unverified',
    summaryEn:
      'Police arrested the main accused over the alleged rape and others over a video shared online. We found no report of a charge sheet or verdict.',
    summaryBn:
      'ধর্ষণের অভিযোগে প্রধান অভিযুক্ত এবং অনলাইনে ভিডিও ছড়ানোর অভিযোগে কয়েকজন গ্রেপ্তার হন। অভিযোগপত্র বা রায়ের কোনো খবর আমরা পাইনি।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/crime-justice/news/cumilla-rape-main-accused-arrested-3928111'],
      ['BSS', 'https://www.bssnews.net/others/287389'],
    ],
  },
  {
    id: 'JC-BD-2025-06A',
    titleEn: 'Rape of a child, Gangni, Meherpur',
    titleBn: 'গাংনীতে শিশু ধর্ষণ, মেহেরপুর',
    date: '2025-06-16',
    filed: null,
    district: 'khulna',
    place: 'Gangni, Meherpur',
    court: 'Child violence prevention tribunal, Meherpur',
    status: 'judgment',
    events: [['judgment', '2026-05-24']],
    summaryEn: 'The tribunal sentenced one man to death after a trial of 29 working days.',
    summaryBn: '২৯ কার্যদিবসের বিচার শেষে ট্রাইব্যুনাল একজনকে মৃত্যুদণ্ড দেন।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/crime-justice/news/man-sentenced-death-over-rape-11-year-old-meherpur-4183541'],
      ['The Business Standard', 'https://www.tbsnews.net/bangladesh/court/child-rape-case-meherpur-settled-29-working-days-one-die-1447871'],
    ],
  },
  {
    id: 'JC-BD-2025-03A',
    titleEn: 'Rape and murder of a child, Magura',
    titleBn: 'শিশু ধর্ষণ ও হত্যা, মাগুরা',
    date: '2025-03-01',
    precision: 'month',
    dateNote: 'Early March 2025. Reports differ on the exact day.',
    filed: '2025-03-08',
    district: 'khulna',
    place: 'Magura',
    court: 'High Court Division (after a Magura tribunal)',
    status: 'judgment',
    events: [['trial', '2025-04-23'], ['judgment', '2025-05-17'], ['appeal', '2026-08-31']],
    summaryEn:
      'The child died in hospital on 13 March 2025 and protests followed across the country. The tribunal sentenced one man to death and acquitted three others. The High Court upheld the death sentence.',
    summaryBn:
      '২০২৫ সালের ১৩ মার্চ শিশুটি হাসপাতালে মারা যায় এবং সারা দেশে প্রতিবাদ হয়। ট্রাইব্যুনাল একজনকে মৃত্যুদণ্ড দেন ও তিনজনকে খালাস দেন। হাইকোর্ট মৃত্যুদণ্ড বহাল রাখেন।',
    sources: [
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/court/418733/high-court-gives-verdict-in-magura-child'],
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/crime-and-law/9qg7mjh6nb'],
    ],
  },
  {
    id: 'JC-BD-2024-10A',
    titleEn: 'Gang rape of a woman, Rashidpur, Jamalpur',
    titleBn: 'রশিদপুরে নারীকে দলবদ্ধ ধর্ষণ, জামালপুর',
    date: '2024-10-19',
    dateNote: 'Some reports gave the year as 2004. A fact-check found that this was a mistake.',
    filed: null,
    district: 'mymensingh',
    place: 'Rashidpur, Jamalpur',
    court: 'Women and Children Repression Prevention Tribunal-1, Jamalpur',
    status: 'judgment',
    events: [['judgment', '2026-08-31']],
    summaryEn: 'The tribunal sentenced three men to death, including a local council member.',
    summaryBn: 'ট্রাইব্যুনাল একজন ইউপি সদস্যসহ তিনজনকে মৃত্যুদণ্ড দেন।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/crime-justice/news/three-sentenced-death-gang-rape-jamalpur-4261211'],
      ['Dismislab', 'https://en.dismislab.com/jamalpur-rape-case/'],
    ],
  },
  {
    id: 'JC-BD-2024-02A',
    titleEn: 'Alleged gang rape at Jahangirnagar University, Savar',
    titleBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ে দলবদ্ধ ধর্ষণের অভিযোগ, সাভার',
    date: '2024-02-03',
    filed: null,
    district: 'dhaka',
    place: 'Savar, Dhaka',
    court: null,
    status: 'unverified',
    summaryEn:
      'A case was filed against six people and four were quickly arrested. Protests followed on campus and the university expelled students. We found no report of a verdict.',
    summaryBn:
      'ছয়জনের বিরুদ্ধে মামলা হয় এবং দ্রুত চারজন গ্রেপ্তার হন। ক্যাম্পাসে প্রতিবাদ হয় ও বিশ্ববিদ্যালয় কয়েকজন শিক্ষার্থীকে বহিষ্কার করে। রায়ের কোনো খবর আমরা পাইনি।',
    sources: [
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/b7l6fkxaj1'],
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/news/rape-ju-campus-5-students-expelled-certificates-2-revoked-3564241'],
    ],
  },
  {
    id: 'JC-BD-2022-08A',
    titleEn: 'Robbery and alleged gang rape on a night bus, Madhupur, Tangail',
    titleBn: 'মধুপুরে চলন্ত বাসে ডাকাতি ও দলবদ্ধ ধর্ষণের অভিযোগ, টাঙ্গাইল',
    date: '2022-08-02',
    dateNote: 'The night of 2–3 August 2022.',
    filed: null,
    district: 'dhaka',
    place: 'Madhupur, Tangail',
    court: null,
    status: 'unverified',
    summaryEn:
      'A gang took over a bus, robbed passengers and allegedly raped a woman. More than ten people were arrested. A first medical test found no evidence of rape but noted injuries, and one accused confessed in court. We found no report of a verdict.',
    summaryBn:
      'একটি চক্র বাসের নিয়ন্ত্রণ নিয়ে যাত্রীদের লুট করে এবং এক নারীকে ধর্ষণ করে বলে অভিযোগ। দশজনের বেশি গ্রেপ্তার হন। প্রাথমিক পরীক্ষায় ধর্ষণের আলামত মেলেনি, তবে আঘাতের চিহ্ন ছিল; একজন আসামি আদালতে স্বীকারোক্তি দেন। রায়ের কোনো খবর আমরা পাইনি।',
    sources: [
      ['Dhaka Tribune', 'https://www.dhakatribune.com/nation/2022/08/08/tangail-robbery-and-gang-rape-mastermind-among-10-held'],
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/nation/291864/tangail-robbery-and-gang-rape-preliminary-tests'],
    ],
  },
  {
    id: 'JC-BD-2021-12A',
    titleEn: 'Alleged gang rape of a tourist, Cox’s Bazar',
    titleBn: 'পর্যটককে দলবদ্ধ ধর্ষণের অভিযোগ, কক্সবাজার',
    date: '2021-12-22',
    filed: '2021-12-23',
    district: 'chattogram',
    place: 'Cox’s Bazar',
    court: null,
    status: 'unverified',
    summaryEn:
      'A case was filed against seven people and six had been arrested by the end of December 2021. We found no report of a verdict.',
    summaryBn:
      'সাতজনের বিরুদ্ধে মামলা হয় এবং ২০২১ সালের ডিসেম্বরের মধ্যে ছয়জন গ্রেপ্তার হন। রায়ের কোনো খবর আমরা পাইনি।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/crime-justice/news/coxs-bazar-rape-no-one-arrested-yet-2924856'],
      ['UNB', 'https://unb.com.bd/category/bangladesh/coxs-bazar-gang-rape-another-accused-held/84916'],
    ],
  },
  {
    id: 'JC-BD-2020-09B',
    titleEn: 'Gang rape at MC College hostel, Sylhet',
    titleBn: 'এমসি কলেজ ছাত্রাবাসে দলবদ্ধ ধর্ষণ, সিলেট',
    date: '2020-09-25',
    filed: null,
    district: 'sylhet',
    place: 'Sylhet',
    court: 'Speedy Trial Tribunal, Sylhet',
    status: 'judgment',
    events: [['judgment', '2026-07-14']],
    summaryEn:
      'Nearly six years later, the tribunal sentenced one man to death and three to life imprisonment, and acquitted four others.',
    summaryBn:
      'প্রায় ছয় বছর পর ট্রাইব্যুনাল একজনকে মৃত্যুদণ্ড ও তিনজনকে যাবজ্জীবন কারাদণ্ড দেন এবং চারজনকে খালাস দেন।',
    sources: [
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/nation/415148/1-sentenced-to-death-3-to-life-in-mc-college-rape'],
      ['The Daily Star', 'https://www.thedailystar.net/news/crime-justice/news/mc-college-rape-one-sentenced-death-three-jailed-life-4224166'],
      ['BSS', 'https://www.bssnews.net/others/405581'],
    ],
  },
  {
    id: 'JC-BD-2020-09A',
    titleEn: 'Rape and torture of a woman, Begumganj, Noakhali',
    titleBn: 'বেগমগঞ্জে নারীকে ধর্ষণ ও নির্যাতন, নোয়াখালী',
    date: '2020-09-02',
    dateNote: 'The day of the filmed attack, as reported.',
    filed: null,
    district: 'chattogram',
    place: 'Begumganj, Noakhali',
    court: 'Women and Children Repression Prevention Tribunal-1, Noakhali',
    status: 'judgment',
    events: [['judgment', '2021-10-04']],
    summaryEn:
      'A video of the attack led to nationwide protests in October 2020. In the rape case, the tribunal sentenced two men to life imprisonment. Related cases were filed separately.',
    summaryBn:
      'হামলার ভিডিও ছড়ালে ২০২০ সালের অক্টোবরে সারা দেশে প্রতিবাদ হয়। ধর্ষণ মামলায় ট্রাইব্যুনাল দুজনকে যাবজ্জীবন কারাদণ্ড দেন। সংশ্লিষ্ট অন্য মামলাগুলো আলাদা।',
    sources: [
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/court/260474/2-get-life-term-in-infamous-noakhali-rape-case'],
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/crime-and-law/two-get-life-term-in-noakhali-rape-case'],
    ],
  },
  {
    id: 'JC-BD-2020-01A',
    titleEn: 'Rape of a university student, Kurmitola, Dhaka',
    titleBn: 'কুর্মিটোলায় বিশ্ববিদ্যালয় শিক্ষার্থী ধর্ষণ, ঢাকা',
    date: '2020-01-05',
    filed: null,
    district: 'dhaka',
    place: 'Kurmitola, Dhaka',
    court: 'Women and Children Repression Prevention Tribunal-7, Dhaka',
    status: 'judgment',
    events: [['judgment', '2020-11-19']],
    summaryEn:
      'The tribunal sentenced the only accused to life imprisonment. He escaped from jail in August 2024 and was later caught again.',
    summaryBn:
      'ট্রাইব্যুনাল একমাত্র আসামিকে যাবজ্জীবন কারাদণ্ড দেন। তিনি ২০২৪ সালের আগস্টে কারাগার থেকে পালান এবং পরে আবার গ্রেপ্তার হন।',
    sources: [
      ['New Age', 'https://www.newagebd.net/article/122020/majnu-jailed-for-life-for-raping-du-student'],
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/crime-justice/news/du-student-rape-convict-who-fled-kashipur-jail-arrested-again-3709191'],
    ],
  },
  {
    id: 'JC-BD-2019-07A',
    titleEn: 'Rape and murder of a child, Wari, Dhaka',
    titleBn: 'ওয়ারীতে শিশু ধর্ষণ ও হত্যা, ঢাকা',
    date: '2019-07-05',
    filed: '2019-07-06',
    district: 'dhaka',
    place: 'Wari, Dhaka',
    court: 'Women and Children Repression Prevention Tribunal-1, Dhaka',
    status: 'judgment',
    events: [['trial', '2020-01-02'], ['judgment', '2020-03-09']],
    summaryEn: 'The tribunal sentenced one man to death. We found no report of a High Court decision.',
    summaryBn: 'ট্রাইব্যুনাল একজনকে মৃত্যুদণ্ড দেন। হাইকোর্টের সিদ্ধান্তের কোনো খবর আমরা পাইনি।',
    sources: [
      ['bdnews24.com', 'https://bdnews24.com/bangladesh/2020/03/09/man-sentenced-to-death-for-killing-child-after-rape-in-wari'],
    ],
  },
  {
    id: 'JC-BD-2018-12A',
    titleEn: 'Election-night gang rape, Subarnachar, Noakhali',
    titleBn: 'সুবর্ণচরে নির্বাচনের রাতে দলবদ্ধ ধর্ষণ, নোয়াখালী',
    date: '2018-12-30',
    filed: '2018-12-31',
    district: 'chattogram',
    place: 'Subarnachar, Noakhali',
    court: 'Women and Children Repression Prevention Tribunal-2, Noakhali',
    status: 'judgment',
    events: [['judgment', '2024-02-05']],
    summaryEn:
      'The attack took place on the night of the 2018 general election. The tribunal sentenced ten people to death and six to life imprisonment. We found no report of a High Court decision.',
    summaryBn:
      '২০১৮ সালের জাতীয় নির্বাচনের রাতে ঘটনাটি ঘটে। ট্রাইব্যুনাল দশজনকে মৃত্যুদণ্ড ও ছয়জনকে যাবজ্জীবন কারাদণ্ড দেন। হাইকোর্টের সিদ্ধান্তের কোনো খবর আমরা পাইনি।',
    sources: [
      ['The Daily Star', 'https://www.thedailystar.net/news/bangladesh/crime-justice/news/subarnachar-rape-10-get-death-6-life-imprisonment-3536701'],
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/local-news/ruszfbfhwo'],
    ],
  },
  {
    id: 'JC-BD-2017-08A',
    titleEn: 'Rape and murder of a student on a moving bus, Tangail',
    titleBn: 'চলন্ত বাসে শিক্ষার্থী ধর্ষণ ও হত্যা, টাঙ্গাইল',
    date: '2017-08-25',
    filed: '2017-08-26',
    district: 'dhaka',
    place: 'Madhupur, Tangail',
    court: 'High Court Division (after a Tangail court)',
    status: 'judgment',
    events: [['trial', '2017-11-29'], ['judgment', '2018-02-12'], ['appeal', '2025-01-27']],
    summaryEn:
      'The trial court sentenced four men to death and one to seven years in prison. The High Court later reduced three death sentences, two to life imprisonment and one to seven years. The fourth man had died in custody.',
    summaryBn:
      'বিচারিক আদালত চারজনকে মৃত্যুদণ্ড ও একজনকে সাত বছরের কারাদণ্ড দেন। পরে হাইকোর্ট তিনজনের মৃত্যুদণ্ড কমান: দুজনের যাবজ্জীবন ও একজনের সাত বছর। চতুর্থজন হেফাজতে মারা যান।',
    sources: [
      ['New Age', 'https://www.newagebd.net/post/country/256497/hc-commutes-death-sentences-in-tangail-bus-rape-and-murder-case'],
    ],
  },
  {
    id: 'JC-BD-2017-03A',
    titleEn: 'Banani hotel rape case, Dhaka (all accused acquitted)',
    titleBn: 'বনানী হোটেল ধর্ষণ মামলা, ঢাকা (সব আসামি খালাস)',
    date: '2017-03-28',
    dateNote: 'The date alleged in the case.',
    filed: '2017-05-06',
    district: 'dhaka',
    place: 'Banani, Dhaka',
    court: 'Women and Children Repression Prevention Tribunal, Dhaka',
    status: 'judgment',
    events: [['judgment', '2021-11-11']],
    summaryEn:
      'Two students filed the case 38 days after the alleged incident. The tribunal acquitted all five accused, saying the charges were not proved. The judge’s remarks were widely criticised. We found no report of an appeal decision.',
    summaryBn:
      'অভিযোগের ঘটনার ৩৮ দিন পর দুই শিক্ষার্থী মামলা করেন। অভিযোগ প্রমাণিত হয়নি জানিয়ে ট্রাইব্যুনাল পাঁচ আসামির সবাইকে খালাস দেন। বিচারকের মন্তব্য ব্যাপক সমালোচিত হয়। আপিলের সিদ্ধান্তের কোনো খবর আমরা পাইনি।',
    sources: [
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/crime-and-law/five-acquitted-of-raintree-hotel-rape-case'],
      ['Dhaka Tribune', 'https://www.dhakatribune.com/bangladesh/court/2021/11/17/banani-rape-no-mention-of-rejecting-case-after-72-hours-in-full-verdict'],
    ],
  },
  {
    id: 'JC-BD-2016-03A',
    titleEn: 'Rape and murder of a college student, Cumilla cantonment',
    titleBn: 'সেনানিবাস এলাকায় কলেজছাত্রী ধর্ষণ ও হত্যা, কুমিল্লা',
    date: '2016-03-20',
    filed: null,
    district: 'chattogram',
    place: 'Cumilla',
    court: null,
    status: 'investigation',
    summaryEn:
      'The case is still under investigation after more than ten years. Investigators said DNA tests showed rape. New DNA tests were ordered and suspects were arrested in 2026. No trial had been reported when this was researched.',
    summaryBn:
      'দশ বছরের বেশি সময় পরও মামলাটি তদন্তাধীন। তদন্তকারীরা জানান, ডিএনএ পরীক্ষায় ধর্ষণের প্রমাণ মিলেছে। ২০২৬ সালে নতুন ডিএনএ পরীক্ষার আদেশ হয় ও সন্দেহভাজন গ্রেপ্তার হন। তথ্য সংগ্রহের সময় পর্যন্ত বিচার শুরুর খবর পাওয়া যায়নি।',
    sources: [
      ['bdnews24.com', 'https://bdnews24.com/bangladesh/676f8330b559'],
      ['Prothom Alo English', 'https://en.prothomalo.com/bangladesh/9huqzgjpol'],
    ],
  },
];

const EVENT_TITLES: Partial<Record<TimelineStage, [string, string]>> = {
  reported: ['Incident', 'ঘটনা'],
  filed: ['Case filed', 'মামলা দায়ের'],
  trial: ['Charges framed', 'অভিযোগ গঠন'],
  judgment: ['Trial court verdict', 'বিচারিক আদালতের রায়'],
  appeal: ['High Court decision', 'হাইকোর্টের সিদ্ধান্ত'],
};

/** The researched cases as unpublished, unverified database records. */
export function buildResearchedDrafts(): (DatabaseCase & { id: string })[] {
  const now = new Date().toISOString();
  return CASES.map((c) => {
    const stages: [TimelineStage, string][] = [
      ['reported', c.date],
      ...(c.filed ? [['filed', c.filed] as [TimelineStage, string]] : []),
      ...(c.events || []),
    ];
    return {
      id: c.id,
      titleEn: c.titleEn,
      titleBn: c.titleBn,
      summaryEn: c.summaryEn,
      summaryBn: c.summaryBn,
      incidentDate: c.date,
      datePrecision: c.precision || 'day',
      dateExplanation: c.dateNote || '',
      complaintDate: c.filed,
      district: c.district,
      locationDetails: c.place,
      courtName: c.court,
      legalStatus: c.status,
      verificationStatus: 'unverified',
      lastVerifiedAt: RESEARCHED_ON,
      publicationStatus: 'draft',
      createdAt: now,
      updatedAt: now,
      updatedBy: 'admin',
      events: stages.map(([stage, eventDate], i) => ({
        id: `ev-${i + 1}`,
        caseId: c.id,
        stage,
        eventDate,
        titleEn: EVENT_TITLES[stage]![0],
        titleBn: EVENT_TITLES[stage]![1],
        verificationStatus: 'unverified',
        visibility: 'public',
      })),
      sources: c.sources.map(([publisher, url], i) => ({
        id: `src-${i + 1}`,
        caseId: c.id,
        publisher,
        url,
        sourceType: 'reputable_news',
        publicationDate: null,
        dateAccessed: RESEARCHED_ON,
        verificationStatus: 'unverified',
      })),
    };
  });
}
