"use client";

import { motion } from "framer-motion";
import { Check, Sparkles, Zap, Crown } from "lucide-react";

interface PricingPlan {
  name: string;
  icon: React.ReactNode;
  price: string;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  cta: string;
}

const plans: PricingPlan[] = [
  {
    name: "무료",
    icon: <Zap className="w-5 h-5" />,
    price: "0",
    period: "원/월",
    description: "블로그 순위 추적을 시작하세요",
    features: [
      "일 10회 순위 조회",
      "키워드 3개 등록",
      "기본 순위 리포트",
      "7일 데이터 보관",
    ],
    cta: "무료로 시작하기",
  },
  {
    name: "프로",
    icon: <Sparkles className="w-5 h-5" />,
    price: "19,900",
    period: "원/월",
    description: "본격적인 블로그 관리를 위한 플랜",
    features: [
      "무제한 순위 조회",
      "키워드 50개 등록",
      "경쟁자 분석 (5명)",
      "실시간 알림 (카카오톡)",
      "30일 데이터 보관",
      "트렌드 리포트 (PDF)",
    ],
    popular: true,
    cta: "프로 시작하기",
  },
  {
    name: "엔터프라이즈",
    icon: <Crown className="w-5 h-5" />,
    price: "49,900",
    period: "원/월",
    description: "팀과 에이전시를 위한 플랜",
    features: [
      "프로 플랜의 모든 기능",
      "무제한 키워드 등록",
      "경쟁자 분석 (무제한)",
      "팀 멤버 5인",
      "API 접근",
      "전담 매니저",
      "365일 데이터 보관",
    ],
    cta: "문의하기",
  },
];

export default function Pricing() {
  return (
    <section className="py-20 sm:py-28 relative bg-gray-50/50" id="pricing">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-[#03C75A]/10 text-[#03C75A] mb-4">
            요금제
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            합리적인 가격, 강력한 기능
          </h2>
          <p className="text-gray-500 text-lg">
            필요에 맞는 플랜을 선택하세요. 언제든 업그레이드할 수 있습니다.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className={`relative rounded-2xl p-6 sm:p-8 ${
                plan.popular
                  ? "glass-strong border-[#03C75A]/30 scale-[1.02] shadow-lg"
                  : "glass"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#03C75A] text-white text-xs font-bold">
                  인기
                </div>
              )}

              <div className="flex items-center gap-2 mb-4">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    plan.popular
                      ? "bg-[#03C75A]/20 text-[#03C75A]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {plan.icon}
                </div>
                <span className="text-lg font-bold text-gray-900">{plan.name}</span>
              </div>

              <div className="mb-4">
                <span className="text-4xl font-black text-gray-900">{plan.price}</span>
                <span className="text-gray-500 ml-1">{plan.period}</span>
              </div>

              <p className="text-gray-500 text-sm mb-6">{plan.description}</p>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-3 text-sm">
                    <Check
                      className={`w-4 h-4 flex-shrink-0 ${
                        plan.popular ? "text-[#03C75A]" : "text-gray-400"
                      }`}
                    />
                    <span className="text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-3 rounded-xl font-semibold transition-colors cursor-pointer ${
                  plan.popular
                    ? "bg-[#03C75A] hover:bg-[#02a04a] text-white glow-button"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                {plan.cta}
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
