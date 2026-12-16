'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import { KidArrowRightIcon, KidLearnIcon } from '@/components/kid/icons';
import { TactileButton } from '@/components/kid/TactileButton';
import { sound } from '@/lib/sound';

interface GradeData {
  grade: number;
  label: string;
  age: string;
  summary: string;
  mathTopics: string[];
  highlight: string;
}

const GRADES_DATA: GradeData[] = [
  {
    grade: 1,
    label: 'Lớp 1',
    age: '6 - 7 tuổi',
    summary: 'Bé làm quen với số đếm, phép cộng trừ, các hình cơ bản và cách xem giờ đúng.',
    mathTopics: [
      'Đếm & so sánh số trong phạm vi 10, 20, 100',
      'Phép cộng, trừ đơn giản qua que tính màu',
      'Nhận biết hình vuông, tròn, tam giác, chữ nhật',
      'Xem đồng hồ giờ đúng & các ngày trong tuần',
    ],
    highlight: 'Hỗ trợ 100% giọng đọc audio câu hỏi để bé chưa thạo chữ vẫn tự học vui vẻ!',
  },
  {
    grade: 2,
    label: 'Lớp 2',
    age: '7 - 8 tuổi',
    summary: 'Bé luyện cộng trừ có nhớ trong phạm vi 1.000 và làm quen với bảng nhân, bảng chia.',
    mathTopics: [
      'Phép cộng, trừ có nhớ trong phạm vi 100 & 1000',
      'Bắt đầu làm quen bảng nhân, chia 2 và 5',
      'Đơn vị đo độ dài (dm, m, km) & khối lượng (kg)',
      'Bài toán có lời văn một bước tính trực quan',
    ],
    highlight: 'Các bài toán đố minh họa bằng tranh vẽ kích thích sự tò mò của trẻ.',
  },
  {
    grade: 3,
    label: 'Lớp 3',
    age: '8 - 9 tuổi',
    summary: 'Bé luyện bảng cửu chương, tính chu vi, diện tích và giải Toán bằng hai bước.',
    mathTopics: [
      'Bảng nhân & chia đầy đủ từ 2 đến 9 (Cửu chương)',
      'Làm quen số có bốn, năm chữ số & chữ số La Mã',
      'Tính chu vi & diện tích hình vuông, hình chữ nhật',
      'Giải bài toán bằng hai bước tính thông minh',
    ],
    highlight: 'Mini-game rèn luyện tốc độ phản xạ bảng cửu chương cực kỳ hào hứng!',
  },
  {
    grade: 4,
    label: 'Lớp 4',
    age: '9 - 10 tuổi',
    summary: 'Bé làm quen với phân số, các loại góc và cách đọc biểu đồ cột.',
    mathTopics: [
      'Khái niệm & 4 phép tính với Phân số',
      'Góc nhọn, góc tù, đường thẳng song song & vuông góc',
      'Đọc & phân tích biểu đồ cột, bảng số liệu',
      'Dạng toán tìm hai số khi biết Tổng - Tỉ, Hiệu - Tỉ',
    ],
    highlight: 'Hệ thống AI phân tích điểm yếu phân số và hướng dẫn phương pháp giải từng bước.',
  },
  {
    grade: 5,
    label: 'Lớp 5',
    age: '10 - 11 tuổi',
    summary: 'Bé luyện tính với số thập phân, tỉ số phần trăm và khám phá hình học không gian.',
    mathTopics: [
      'Số thập phân & các phép tính nâng cao',
      'Tỉ số phần trăm & bài toán tính lãi suất, giảm giá',
      'Hình tròn, hình thang, hình hộp chữ nhật & hình lập phương',
      'Toán chuyển động đều: Vận tốc, Quãng đường, Thời gian',
    ],
    highlight: 'Bộ đề thi thử chuyển cấp kèm bảng phân tích năng lực chi tiết từng chuyên đề.',
  },
];

export const CurriculumTabs: React.FC = () => {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [selectedGrade, setSelectedGrade] = useState<number>(1);

  const currentGradeData =
    GRADES_DATA.find((g) => g.grade === selectedGrade) || GRADES_DATA[0];

  const handleSelectGrade = (grade: number) => {
    sound.playPop();
    setSelectedGrade(grade);
  };

  return (
    <section id="chuong-trinh" className="py-16 md:py-24 bg-white relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-10">
          <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-black text-slate-800 tracking-tight">
            Chương trình Toán từ lớp 1 đến lớp 5
          </h2>
          <p className="text-slate-800 text-sm sm:text-base font-bold">
            Nội dung thiết kế chuẩn mực theo chương trình giáo dục phổ thông mới, chia nhỏ theo từng bài học trực quan kèm giọng đọc.
          </p>
        </div>

        {/* Grade Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
          {GRADES_DATA.map((item) => (
            <button
              key={item.grade}
              type="button"
              onClick={() => handleSelectGrade(item.grade)}
              aria-pressed={selectedGrade === item.grade}
              className={`min-h-11 px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-black text-sm font-display transition-colors border-2 ${
                selectedGrade === item.grade
                  ? 'bg-[#B8DDF2] text-slate-900 border-[#76ACC9] shadow-tactile-blue'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-amber-50'
              }`}
            >
              <span>{item.label}</span>
              <span className="hidden sm:inline-block ml-1.5">
                ({item.age})
              </span>
            </button>
          ))}
        </div>

        {/* Grade Details Showcase Card */}
        <AnimatePresence mode="wait">
          <m.div
            key={currentGradeData.grade}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
            className="bg-kid-cream border-3 border-amber-300 rounded-5xl p-6 sm:p-9 shadow-md space-y-6"
          >
            <div className="space-y-2 border-b border-amber-200 pb-4">
              <h3 className="font-display text-xl font-black text-slate-900">
                {currentGradeData.label} <span className="text-sm font-bold">({currentGradeData.age})</span>
              </h3>
              <p className="text-sm font-bold text-slate-800 sm:text-base">{currentGradeData.summary}</p>
            </div>

            <div className="space-y-3 rounded-3xl border-2 border-amber-200 bg-white p-4 sm:p-5">
              <h4 className="flex items-center gap-2 font-display text-base font-black text-slate-900 sm:text-lg">
                <KidLearnIcon className="size-5 shrink-0" />
                Chủ đề Toán trọng tâm
              </h4>
              <ul className="grid gap-x-6 gap-y-2.5 md:grid-cols-2">
                {currentGradeData.mathTopics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2.5 text-sm font-bold text-slate-800">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-sm font-bold text-slate-800">{currentGradeData.highlight}</p>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm font-bold text-slate-800">
                Tất cả bài học đều tích hợp bài tập tương tác &amp; chấm điểm tự động.
              </span>
              <TactileButton
                variant="yellow"
                size="md"
                onClick={() => {
                  sound.playPop();
                  router.push(`/assessment?grade=${currentGradeData.grade}`);
                }}
                className="w-full whitespace-normal text-center font-display text-sm font-black text-amber-950 sm:w-auto"
              >
                <span>Làm khảo sát Toán</span>
                <KidArrowRightIcon className="ml-1 size-5 shrink-0" />
              </TactileButton>
            </div>
          </m.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
