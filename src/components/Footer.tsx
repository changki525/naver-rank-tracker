"use client";

import { TrendingUp } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#03C75A] flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-gray-900">NaverRank</span>
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-400">
            <a href="#" className="hover:text-gray-700 transition-colors">
              이용약관
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors">
              개인정보처리방침
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors">
              고객센터
            </a>
          </div>

          <p className="text-xs text-gray-400">
            &copy; 2026 NaverRank. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
