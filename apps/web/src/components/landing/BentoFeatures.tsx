'use client';

import React from 'react';
import { m } from 'framer-motion';
import { Calculator, Bot, Award } from 'lucide-react';
import { cardMotion, listItemVariants, staggerContainerVariants } from '@/lib/motion';

export const BentoFeatures: React.FC = () => {
  return (
    <section id="kham-pha" className="py-16 md:py-24 bg-kid-cream relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-12">
          <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-black text-slate-800 tracking-tight">
            Học Toán theo cách bé thích
          </h2>
          <p className="text-slate-800 text-sm sm:text-base font-bold">
            Khám phá bài học bằng hình ảnh, luyện tập cùng Cú Bi và thử sức với trò chơi Toán.
          </p>
        </div>

        {/* Bento Grid */}
        <m.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <m.div
            variants={listItemVariants}
            whileHover={cardMotion.whileHover}
            transition={cardMotion.transition}
            className="md:col-span-2 bg-gradient-to-br from-amber-100/80 via-white to-amber-50/60 border-3 border-amber-300 rounded-4xl p-6 sm:p-8 shadow-sm flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-200/30 rounded-full -translate-y-16 translate-x-16 group-hover:scale-125 transition-transform" />

            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400 border border-amber-500 text-amber-950 flex items-center justify-center shadow-xs">
                  <Calculator className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-black text-slate-800">
                  Toán Học Trực Quan &amp; Vui Nhộn
                </h3>
                <p className="text-slate-800 text-sm sm:text-base font-bold leading-relaxed max-w-xl">
                  Tạm biệt những con số khô khan! Mỗi bài toán là một câu chuyện sinh động giúp các bé lớp 1-5 hiểu thấu đáo bản chất phép tính thay vì học vẹt.
                </p>
              </div>

              {/* Visual preview pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <div className="bg-white/80 p-3 rounded-2xl border border-amber-200">
                  <span className="text-sm font-bold text-slate-800">Tia số sinh động &amp; Que tính màu</span>
                </div>
                <div className="bg-white/80 p-3 rounded-2xl border border-amber-200">
                  <span className="text-sm font-bold text-slate-800">Giọng đọc audio tiếng Việt mọi đề bài</span>
                </div>
                <div className="bg-white/80 p-3 rounded-2xl border border-amber-200">
                  <span className="text-sm font-bold text-slate-800">Phép nhân, chia, phân số dễ hiểu</span>
                </div>
                <div className="bg-white/80 p-3 rounded-2xl border border-amber-200">
                  <span className="text-sm font-bold text-slate-800">Hình học không gian qua mô hình 3D</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-amber-200/60 flex items-center justify-between text-sm font-black text-amber-900">
              <span>Bám sát chương trình sách giáo khoa mới Bộ GD&amp;ĐT</span>
            </div>
          </m.div>

          <m.div
            variants={listItemVariants}
            whileHover={cardMotion.whileHover}
            transition={cardMotion.transition}
            className="bg-gradient-to-br from-sky-100/80 via-white to-sky-50/60 border-3 border-sky-300 rounded-4xl p-6 sm:p-8 shadow-sm flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-36 h-36 bg-sky-200/30 rounded-full -translate-y-12 translate-x-12 group-hover:scale-125 transition-transform" />

            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-400 border border-sky-500 text-sky-950 flex items-center justify-center shadow-xs">
                  <Bot className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-2xl font-black text-slate-800">
                  Gia Sư AI Thấu Hiểu
                </h3>
                <p className="text-slate-800 text-sm font-bold leading-relaxed">
                  Được hỗ trợ bởi mô hình DeepSeek AI, hệ thống tự động nhận diện dạng bài bé đang lúng túng để thiết kế lộ trình ôn tập vừa vặn, không tạo áp lực điểm số.
                </p>
              </div>

              <div className="space-y-2 pt-1 text-sm font-bold text-slate-800">
                <div className="bg-white/80 p-2.5 rounded-xl border border-sky-200">
                  <span>Phân tích năng lực 5 cấp độ</span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-sky-200">
                  <span>Bài tập gợi mở từng bước</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-sky-200/60 flex items-center justify-between text-sm font-black text-sky-900">
              <span>Học đúng tốc độ riêng của bé</span>
            </div>
          </m.div>

          <m.div
            variants={listItemVariants}
            whileHover={cardMotion.whileHover}
            transition={cardMotion.transition}
            className="bg-gradient-to-br from-purple-100/80 via-white to-purple-50/60 border-3 border-purple-300 rounded-4xl p-6 sm:p-8 shadow-sm flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-200/30 rounded-full -translate-y-16 translate-x-16 group-hover:scale-125 transition-transform" />

            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-purple-400 border border-purple-500 text-purple-950 flex items-center justify-center shadow-xs">
                  <Award className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-2xl sm:text-3xl font-black text-slate-800">
                  Đấu Trường Trạng Nguyên &amp; Đổi Quà Linh Vật
                </h3>
                <p className="text-slate-800 text-sm sm:text-base font-bold leading-relaxed max-w-xl">
                  Biến giờ học thành một chuyến phiêu lưu kỳ thú! Bé làm bài đúng để tích lũy sao, thăng cấp từ Mầm Non lên Trạng Nguyên Nhí và mở khóa trang phục cho chú Cú Bi.
                </p>
              </div>

              {/* Badges progression showcase */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="bg-white px-3.5 py-2 rounded-2xl border border-purple-200 shadow-xs">
                  <div className="text-sm font-black text-slate-800">Cấp 1: Mầm Non</div>
                  <div className="text-xs text-slate-700 font-bold">Khởi đầu hào hứng</div>
                </div>
                <div className="bg-white px-3.5 py-2 rounded-2xl border border-purple-200 shadow-xs">
                  <div className="text-sm font-black text-slate-800">Cấp 2: Tú Tài</div>
                  <div className="text-xs text-slate-700 font-bold">Chăm chỉ rèn luyện</div>
                </div>
                <div className="bg-gradient-to-r from-amber-200 to-purple-200 px-3.5 py-2 rounded-2xl border-2 border-amber-400 shadow-xs">
                  <div className="text-sm font-black text-purple-950">Cấp 3: Trạng Nguyên Nhí</div>
                  <div className="text-[10px] text-purple-800 font-bold">Đỉnh cao tri thức</div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-purple-200/60 flex items-center justify-between text-sm font-black text-purple-900">
              <span>Học sinh tự giác làm bài mỗi ngày</span>
            </div>
          </m.div>
        </m.div>
      </div>
    </section>
  );
};
