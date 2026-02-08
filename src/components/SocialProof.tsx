"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Users, Search, BarChart3, Clock } from "lucide-react";

interface StatItem {
  icon: React.ReactNode;
  value: number;
  suffix: string;
  label: string;
}

const stats: StatItem[] = [
  {
    icon: <Users className="w-6 h-6" />,
    value: 12847,
    suffix: "+",
    label: "활성 사용자",
  },
  {
    icon: <Search className="w-6 h-6" />,
    value: 3200000,
    suffix: "+",
    label: "총 검색 수",
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    value: 98,
    suffix: "%",
    label: "정확도",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    value: 3,
    suffix: "초",
    label: "평균 조회 시간",
  },
];

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(0) + "K";
  return num.toString();
}

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;

    const duration = 2000;
    const steps = 60;
    const stepDuration = duration / steps;
    let current = 0;

    const timer = setInterval(() => {
      current++;
      const progress = current / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * value));

      if (current >= steps) {
        setCount(value);
        clearInterval(timer);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isInView, value]);

  const display = value >= 1000 ? formatNumber(count) : count.toString();

  return (
    <span ref={ref} className="text-3xl sm:text-4xl font-black gradient-text">
      {display}
      {suffix}
    </span>
  );
}

export default function SocialProof() {
  return (
    <section className="py-20 sm:py-28 relative bg-gray-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            이미 많은 블로거가 사용하고 있습니다
          </h2>
          <p className="text-gray-500 text-lg">
            숫자가 증명하는 신뢰할 수 있는 서비스
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass rounded-2xl p-6 text-center hover:shadow-lg transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#03C75A]/10 text-[#03C75A] mb-4">
                {stat.icon}
              </div>
              <div className="mb-2">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-gray-500 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
