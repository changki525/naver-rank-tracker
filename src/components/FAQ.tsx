"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "네이버 블로그 순위는 어떻게 확인하나요?",
    answer:
      "키워드와 블로그 URL을 입력하면, 네이버 검색 결과에서 해당 블로그 포스팅의 순위를 자동으로 확인합니다. VIEW 탭과 블로그 탭 모두 지원합니다.",
  },
  {
    question: "순위 데이터는 얼마나 정확한가요?",
    answer:
      "실시간 네이버 검색 결과를 기반으로 분석하므로 98% 이상의 정확도를 보장합니다. 다만 네이버의 개인화 검색 설정에 따라 약간의 차이가 있을 수 있습니다.",
  },
  {
    question: "무료 플랜으로도 충분한가요?",
    answer:
      "개인 블로거라면 무료 플랜으로 시작하기에 충분합니다. 하루 10회 조회와 3개 키워드 관리가 가능합니다. 더 많은 키워드와 경쟁자 분석이 필요하다면 프로 플랜을 추천합니다.",
  },
  {
    question: "경쟁자 분석은 어떻게 작동하나요?",
    answer:
      "동일 키워드에서 경쟁 블로그의 URL을 등록하면, 내 블로그와 경쟁 블로그의 순위 변동을 동시에 추적하고 비교 리포트를 제공합니다.",
  },
  {
    question: "알림은 어떤 방식으로 받을 수 있나요?",
    answer:
      "카카오톡 알림과 이메일 알림을 지원합니다. 순위가 상승하거나 하락할 때, 또는 특정 순위 이내로 진입했을 때 알림을 받도록 설정할 수 있습니다.",
  },
];

function FAQItem({
  faq,
  index,
}: {
  faq: { question: string; answer: string };
  index: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="glass rounded-xl overflow-hidden"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer"
      >
        <span className="text-gray-800 font-medium pr-4">{faq.question}</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 sm:px-6 pb-5 sm:pb-6">
              <p className="text-gray-500 text-sm leading-relaxed">
                {faq.answer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  return (
    <section className="py-20 sm:py-28 relative" id="faq">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-[#03C75A]/10 text-[#03C75A] mb-4">
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            자주 묻는 질문
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <FAQItem key={i} faq={faq} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
