"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Activity, Users2, Tags, Bell, LineChart, Shield } from "lucide-react";

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  imageUrl: string;
  span?: string;
}

const features: Feature[] = [
  {
    icon: <Activity className="w-6 h-6" />,
    title: "실시간 순위 추적",
    description:
      "네이버 블로그 검색 결과에서 내 포스팅의 순위를 실시간으로 확인하세요. 키워드별, 시간대별 순위 변동을 한눈에 파악할 수 있습니다.",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    span: "md:col-span-2",
  },
  {
    icon: <Users2 className="w-6 h-6" />,
    title: "경쟁자 분석",
    description:
      "같은 키워드로 경쟁하는 블로그들의 순위 변동을 추적하고 전략을 세우세요.",
    imageUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  },
  {
    icon: <Tags className="w-6 h-6" />,
    title: "키워드 관리",
    description:
      "중요 키워드를 그룹별로 관리하고 우선순위에 따라 모니터링하세요.",
    imageUrl:
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80",
  },
  {
    icon: <Bell className="w-6 h-6" />,
    title: "순위 변동 알림",
    description:
      "순위가 변동되면 즉시 카카오톡, 이메일로 알림을 받으세요. 중요한 변화를 놓치지 않습니다.",
    imageUrl:
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=800&q=80",
  },
  {
    icon: <LineChart className="w-6 h-6" />,
    title: "순위 트렌드 리포트",
    description:
      "일간, 주간, 월간 순위 변동 트렌드를 차트로 확인하고 PDF 리포트로 내보내세요.",
    imageUrl:
      "https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=800&q=80",
    span: "md:col-span-2",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "안전한 데이터 관리",
    description:
      "모든 데이터는 암호화되어 안전하게 저장됩니다. 개인정보 보호를 최우선으로 합니다.",
    imageUrl:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80",
  },
];

export default function FeatureGrid() {
  return (
    <section className="py-20 sm:py-28 relative">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-[#03C75A]/5 blur-[120px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-[#03C75A]/10 text-[#03C75A] mb-4">
            기능 소개
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            블로그 성장에 필요한 모든 것
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            단순한 순위 확인을 넘어, 블로그 성장을 위한 종합 분석 도구를 제공합니다
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`group relative overflow-hidden rounded-2xl min-h-[280px] ${
                feature.span || ""
              }`}
            >
              {/* Background Image */}
              <div className="absolute inset-0">
                <Image
                  src={feature.imageUrl}
                  alt={feature.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
              </div>

              {/* Content */}
              <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#03C75A]/20 text-[#03C75A] mb-4 backdrop-blur-sm border border-[#03C75A]/20">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Hover border glow */}
              <div className="absolute inset-0 rounded-2xl border border-white/0 group-hover:border-[#03C75A]/30 transition-colors duration-300 pointer-events-none" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
