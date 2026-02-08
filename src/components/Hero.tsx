"use client";

import { motion } from "framer-motion";
import RankChecker from "./RankChecker";

const headlineWords = ["내 블로그,", "지금", "몇 위에", "노출되고", "있을까?"];

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const wordVariant = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-[#03C75A]/8 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-[#03C75A]/5 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-[#03C75A]/3 blur-[150px]" />
      </div>

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-[#03C75A] animate-pulse" />
          <span className="text-sm text-gray-600">실시간 네이버 블로그 순위 추적</span>
        </motion.div>

        {/* Staggered Headline */}
        <motion.h1
          variants={container}
          initial="hidden"
          animate="visible"
          className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight mb-6"
        >
          {headlineWords.map((word, i) => (
            <motion.span
              key={i}
              variants={wordVariant}
              className={`inline-block mr-3 ${
                i === 0 ? "gradient-text" : "text-gray-900"
              }`}
            >
              {word}
            </motion.span>
          ))}
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-4"
        >
          키워드만 입력하면 <span className="text-[#03C75A] font-semibold">3초 만에</span> 내 블로그 순위를 확인하세요.
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="text-sm text-gray-400 mb-12"
        >
          매일 수동으로 검색하지 마세요. 자동으로 추적하고, 알림을 받으세요.
        </motion.p>

        {/* Rank Checker Component */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.4 }}
        >
          <RankChecker />
        </motion.div>
      </div>
    </section>
  );
}
