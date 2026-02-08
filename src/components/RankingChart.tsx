"use client";

import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
} from "recharts";

const mockData = [
  { date: "1/1", rank: 12, competitor: 8 },
  { date: "1/5", rank: 9, competitor: 7 },
  { date: "1/10", rank: 7, competitor: 9 },
  { date: "1/15", rank: 5, competitor: 6 },
  { date: "1/20", rank: 3, competitor: 5 },
  { date: "1/25", rank: 2, competitor: 4 },
  { date: "2/1", rank: 1, competitor: 3 },
  { date: "2/5", rank: 2, competitor: 5 },
  { date: "2/10", rank: 1, competitor: 4 },
];

export default function RankingChart() {
  return (
    <section className="py-20 sm:py-28 relative" id="features">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-[#03C75A]/10 text-[#03C75A] mb-4">
            데모
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            순위 변동을 한눈에 확인하세요
          </h2>
          <p className="text-gray-500 text-lg">
            &ldquo;강남 맛집&rdquo; 키워드 기준 순위 추이 예시
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="glass-strong rounded-2xl p-6 sm:p-8"
        >
          {/* Legend */}
          <div className="flex items-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#03C75A]" />
              <span className="text-sm text-gray-500">내 블로그</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#FF6B6B]" />
              <span className="text-sm text-gray-500">경쟁 블로그</span>
            </div>
          </div>

          {/* Chart */}
          <div className="w-full h-[300px] sm:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
                <defs>
                  <linearGradient id="colorRank" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#03C75A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#03C75A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(0,0,0,0.06)"
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                />
                <YAxis
                  reversed
                  domain={[1, 15]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  label={{
                    value: "순위",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#9ca3af",
                    fontSize: 12,
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255,255,255,0.95)",
                    border: "1px solid rgba(0,0,0,0.08)",
                    borderRadius: "12px",
                    padding: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                  labelStyle={{ color: "#111", fontWeight: "bold" }}
                  formatter={(value, name) => [
                    `${value}위`,
                    name === "rank" ? "내 블로그" : "경쟁 블로그",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="rank"
                  stroke="#03C75A"
                  strokeWidth={3}
                  fill="url(#colorRank)"
                  dot={{ r: 4, fill: "#03C75A", strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#03C75A", stroke: "#fff", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="competitor"
                  stroke="#FF6B6B"
                  strokeWidth={2}
                  fill="url(#colorComp)"
                  dot={{ r: 3, fill: "#FF6B6B", strokeWidth: 0 }}
                  strokeDasharray="5 5"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold gradient-text">1위</p>
              <p className="text-xs text-gray-400 mt-1">최고 순위</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">↑ 11</p>
              <p className="text-xs text-gray-400 mt-1">순위 상승</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#03C75A]">92%</p>
              <p className="text-xs text-gray-400 mt-1">Top 5 유지율</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
