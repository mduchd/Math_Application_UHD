'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { m } from 'framer-motion';
import { ArrowRight, Mail, CheckCircle2 } from 'lucide-react';
import { cardMotion, listItemVariants, staggerContainerVariants } from '@/lib/motion';
import { sound } from '@/lib/sound';

export const HeroSection: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playPop();
    if (email.trim()) {
      router.push(`/assessment?email=${encodeURIComponent(email.trim())}`);
    } else {
      router.push('/assessment');
    }
  };

  return (
    <section className="relative flex min-h-screen w-full flex-col overflow-hidden bg-gradient-to-b from-[#D9EDF7] via-[#C5E4F3] to-[#B8DDF2] pt-24 pb-0 sm:pt-28 lg:justify-center lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden aspect-[3/1] lg:block [mask-image:linear-gradient(to_bottom,transparent,black_30%)]">
        <Image
          src="/assets/mascot/owl-pastel.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-contain object-bottom opacity-30"
        />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <m.div
          variants={staggerContainerVariants}
          initial={false}
          animate="visible"
          className="mx-auto max-w-4xl space-y-6 text-center sm:space-y-8"
        >
          {/* Solidroad Big Chunky Typography Header - Owl Yellow Style */}
          <m.div variants={listItemVariants} className="space-y-4">
            <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Học Toán Thông Minh &amp; <br />
              <span className="text-slate-900">
                Luyện Kỹ Năng Sống Cùng Bé
              </span>
            </h1>

            <p className="text-slate-800 text-base sm:text-lg md:text-xl font-bold leading-relaxed max-w-2xl mx-auto">
              Đồng hành cùng Trợ lý Cú Bi thông thái: Cá nhân hóa lộ trình học, trực quan sinh động theo chuẩn Bộ GD&amp;ĐT, không áp lực và tràn ngập niềm vui!
            </p>
          </m.div>

          {/* Solidroad Integrated Input + Button Pill */}
          <m.div variants={listItemVariants} className="pt-2 max-w-xl mx-auto">
            <form
              onSubmit={handleSubmit}
              className="bg-white p-2 rounded-3xl sm:rounded-full shadow-[0_20px_45px_-12px_rgba(0,0,0,0.25)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 transition-all focus-within:ring-4 focus-within:ring-white/50"
            >
              <div className="flex min-h-11 items-center gap-2.5 px-3 sm:pl-5 flex-1 min-w-0">
                <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email phụ huynh hoặc thầy cô..."
                  className="w-full bg-transparent border-none outline-none text-slate-900 placeholder-slate-700 text-sm font-semibold truncate"
                />
              </div>

              <button
                type="submit"
                className="bg-[#B8DDF2] hover:bg-[#A5D3EB] active:bg-[#91C5E2] text-slate-900 font-black text-sm px-4 sm:px-7 min-h-11 py-2.5 sm:py-3 rounded-full flex items-center justify-center gap-1.5 sm:gap-2 shadow-[0_4px_14px_rgba(0,0,0,0.15)] transition-all shrink-0 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Học thử ngay</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6 mt-3 text-sm font-bold text-slate-900">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-slate-800" />
                <span>Miễn phí 100% không quảng cáo</span>
              </span>
              <span className="hidden sm:inline text-slate-800">•</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-slate-800" />
                <span>Chuẩn Bộ GD&amp;ĐT 2026</span>
              </span>
            </div>
          </m.div>
        </m.div>
      </div>
      <div aria-hidden="true" className="relative mt-8 min-h-56 w-full flex-1 overflow-hidden sm:min-h-72 lg:hidden [mask-image:linear-gradient(to_bottom,transparent,black_30%)]">
        <Image
          src="/assets/mascot/owl-pastel.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-contain object-bottom"
        />
      </div>
    </section>
  );
};
