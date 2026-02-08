"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, TrendingUp, Trophy, RotateCcw, AlertCircle, ExternalLink } from "lucide-react";
import confetti from "canvas-confetti";

type TabType = "single" | "bulk";

interface ViewResult {
  position: number;
  type: "blog" | "cafe" | "influencer" | "other";
  typeRank: number | null;
  username: string;
  postUrl: string;
  linkDomain: string;
  author: string;
  snippet: string;
}

interface RankResult {
  rank: number | null;
  overallPosition: number | null;
  targetType: "blog" | "cafe" | "influencer" | "other";
  targetTypeLabel: string;
  keyword: string;
  blogUrl: string;
  totalResults: number;
  totalBlogs: number;
  totalCafes: number;
  results: ViewResult[];
}

interface BulkUrlResult {
  blogUrl: string;
  rank: number | null;
  overallPosition: number | null;
  targetType: "blog" | "cafe" | "influencer" | "other";
  targetTypeLabel: string;
  author: string;
  snippet: string;
}

interface BulkRankResult {
  keyword: string;
  totalResults: number;
  totalBlogs: number;
  totalCafes: number;
  topResults: ViewResult[];
  urlResults: BulkUrlResult[];
}

const loadingSteps = [
  { text: "브라우저를 시작하는 중...", duration: 2000 },
  { text: "네이버 VIEW 탭 검색 중...", duration: 3000 },
  { text: "검색 결과를 불러오는 중...", duration: 4000 },
  { text: "블로그 포스팅 분석 중...", duration: 2000 },
  { text: "순위를 계산하는 중...", duration: 1000 },
];

function fireConfetti() {
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };
  confetti({ ...defaults, particleCount: 80, origin: { x: 0.3, y: 0.6 } });
  confetti({ ...defaults, particleCount: 80, origin: { x: 0.7, y: 0.6 } });
  setTimeout(() => {
    confetti({ ...defaults, particleCount: 50, origin: { x: 0.5, y: 0.4 } });
  }, 200);
}

export default function RankChecker() {
  const [activeTab, setActiveTab] = useState<TabType>("single");
  const [keyword, setKeyword] = useState("");
  const [blogUrl, setBlogUrl] = useState("");
  const [bulkUrls, setBulkUrls] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<RankResult | null>(null);
  const [bulkResult, setBulkResult] = useState<BulkRankResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runLoadingAnimation = async () => {
    let accumulated = 0;
    const totalDuration = loadingSteps.reduce((s, step) => s + step.duration, 0);

    for (let i = 0; i < loadingSteps.length; i++) {
      setCurrentStep(i);
      accumulated += loadingSteps[i].duration;
      const targetProgress = (accumulated / totalDuration) * 90;

      await new Promise<void>((resolve) => {
        const startTime = Date.now();
        const duration = loadingSteps[i].duration;

        const animate = () => {
          const elapsed = Date.now() - startTime;
          const t = Math.min(elapsed / duration, 1);
          const currentProgress = ((accumulated - loadingSteps[i].duration) / totalDuration) * 90;
          setProgress(currentProgress + (targetProgress - currentProgress) * t);
          if (t < 1) {
            requestAnimationFrame(animate);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(animate);
      });
    }
  };

  const handleCheck = async () => {
    if (!keyword.trim() || !blogUrl.trim()) return;

    setIsLoading(true);
    setResult(null);
    setBulkResult(null);
    setError(null);
    setCurrentStep(0);
    setProgress(0);

    abortRef.current = new AbortController();

    const animationPromise = runLoadingAnimation();

    const apiPromise = fetch("/api/rank-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword: keyword.trim(), blogUrl: blogUrl.trim() }),
      signal: abortRef.current.signal,
    });

    try {
      const [, apiResponse] = await Promise.all([animationPromise, apiPromise]);

      setProgress(100);

      if (!apiResponse.ok) {
        const errData = await apiResponse.json();
        throw new Error(errData.error || "순위 확인에 실패했습니다.");
      }

      const data: RankResult = await apiResponse.json();

      await new Promise((r) => setTimeout(r, 300));

      setResult(data);
      setIsLoading(false);

      if (data.overallPosition !== null && data.overallPosition <= 5) {
        fireConfetti();
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      setIsLoading(false);
    }
  };

  const handleBulkCheck = async () => {
    const urls = bulkUrls
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (!keyword.trim() || urls.length === 0) return;

    setIsLoading(true);
    setResult(null);
    setBulkResult(null);
    setError(null);
    setCurrentStep(0);
    setProgress(0);

    abortRef.current = new AbortController();

    const animationPromise = runLoadingAnimation();

    const apiPromise = fetch("/api/rank-check-bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword: keyword.trim(), blogUrls: urls }),
      signal: abortRef.current.signal,
    });

    try {
      const [, apiResponse] = await Promise.all([animationPromise, apiPromise]);

      setProgress(100);

      if (!apiResponse.ok) {
        const errData = await apiResponse.json();
        throw new Error(errData.error || "다량 순위 확인에 실패했습니다.");
      }

      const data: BulkRankResult = await apiResponse.json();

      await new Promise((r) => setTimeout(r, 300));

      setBulkResult(data);
      setIsLoading(false);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    setResult(null);
    setBulkResult(null);
    setError(null);
    setKeyword("");
    setBlogUrl("");
    setBulkUrls("");
    setProgress(0);
    setCurrentStep(0);
  };

  const bulkUrlCount = bulkUrls.split("\n").filter((l) => l.trim()).length;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {!result && !bulkResult && !isLoading && !error && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-strong rounded-2xl overflow-hidden"
          >
            {/* Tab Bar */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("single")}
                className={`flex-1 py-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === "single"
                    ? "text-[#03C75A] border-b-2 border-[#03C75A] bg-white"
                    : "text-gray-400 hover:text-gray-600 bg-gray-50/50"
                }`}
              >
                단건 조회
              </button>
              <button
                onClick={() => setActiveTab("bulk")}
                className={`flex-1 py-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === "bulk"
                    ? "text-[#03C75A] border-b-2 border-[#03C75A] bg-white"
                    : "text-gray-400 hover:text-gray-600 bg-gray-50/50"
                }`}
              >
                다량 조회
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {activeTab === "single" ? (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="검색 키워드 입력 (예: 강남 맛집)"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#03C75A]/50 focus:ring-2 focus:ring-[#03C75A]/20 transition-all text-base"
                    />
                  </div>
                  <div className="relative">
                    <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="URL 입력 (블로그, 카페, 티스토리 등 모든 사이트)"
                      value={blogUrl}
                      onChange={(e) => setBlogUrl(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#03C75A]/50 focus:ring-2 focus:ring-[#03C75A]/20 transition-all text-base"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCheck}
                    disabled={!keyword.trim() || !blogUrl.trim()}
                    className="glow-button w-full py-4 rounded-xl bg-[#03C75A] hover:bg-[#02a04a] text-white font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#03C75A] transition-colors cursor-pointer"
                  >
                    순위 확인하기
                  </motion.button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="검색 키워드 입력 (예: 강남 맛집)"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#03C75A]/50 focus:ring-2 focus:ring-[#03C75A]/20 transition-all text-base"
                    />
                  </div>
                  <div className="relative">
                    <TrendingUp className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                    <textarea
                      placeholder={"URL을 한 줄에 하나씩 입력하세요\n예:\nblog.naver.com/example1\nblog.naver.com/example2\nmyblog.tistory.com"}
                      value={bulkUrls}
                      onChange={(e) => setBulkUrls(e.target.value)}
                      rows={6}
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#03C75A]/50 focus:ring-2 focus:ring-[#03C75A]/20 transition-all text-sm font-mono resize-y"
                    />
                    {bulkUrlCount > 0 && (
                      <span className="absolute right-3 bottom-3 text-xs text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                        {bulkUrlCount}개 URL
                      </span>
                    )}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBulkCheck}
                    disabled={!keyword.trim() || bulkUrlCount === 0}
                    className="glow-button w-full py-4 rounded-xl bg-[#03C75A] hover:bg-[#02a04a] text-white font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#03C75A] transition-colors cursor-pointer"
                  >
                    다량 순위 확인하기
                  </motion.button>
                </div>
              )}
              <p className="text-center text-xs text-gray-400 mt-4">
                실시간 네이버 검색 결과를 기반으로 순위를 확인합니다
              </p>
            </div>
          </motion.div>
        )}

        {isLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-strong rounded-2xl p-8 sm:p-10"
          >
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-gray-500 text-sm mb-1">검색 중</p>
                <p className="text-gray-900 font-semibold text-lg">&ldquo;{keyword}&rdquo;</p>
              </div>

              <div className="relative w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#03C75A] to-[#00e676] rounded-full relative progress-shimmer"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <div className="space-y-2">
                {loadingSteps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{
                      opacity: i <= currentStep ? 1 : 0.3,
                      x: 0,
                    }}
                    transition={{ delay: i * 0.1, duration: 0.3 }}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                        i < currentStep
                          ? "bg-[#03C75A]"
                          : i === currentStep
                          ? "bg-[#03C75A] animate-pulse"
                          : "bg-gray-300"
                      }`}
                    />
                    <span
                      className={`text-sm transition-colors duration-300 ${
                        i <= currentStep ? "text-gray-700" : "text-gray-300"
                      }`}
                    >
                      {step.text}
                    </span>
                    {i < currentStep && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-[#03C75A] text-xs"
                      >
                        ✓
                      </motion.span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass-strong rounded-2xl p-8 sm:p-10"
          >
            <div className="text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
              <p className="text-gray-700 font-medium">{error}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                다시 시도
              </motion.button>
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="glass-strong rounded-2xl p-8 sm:p-10"
          >
            <div className="text-center space-y-4">
              {result.overallPosition !== null ? (
                <>
                  {result.overallPosition <= 5 && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", damping: 10, stiffness: 200, delay: 0.2 }}
                    >
                      <Trophy className="w-16 h-16 text-yellow-500 mx-auto" />
                    </motion.div>
                  )}

                  <div>
                    <p className="text-gray-500 text-sm mb-2">
                      &ldquo;{result.keyword}&rdquo; VIEW 탭 검색 결과
                    </p>
                    <motion.div
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", damping: 12, delay: 0.3 }}
                    >
                      <span className="text-6xl sm:text-7xl font-black gradient-text">
                        {result.overallPosition}
                      </span>
                      <span className="text-2xl sm:text-3xl text-gray-900 font-bold ml-1">위</span>
                    </motion.div>
                    <p className="text-xs text-gray-400 mt-1">
                      VIEW 탭 전체 순위
                    </p>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                      {result.rank !== null && (
                        <>
                          <span>{result.targetTypeLabel} {result.rank}위</span>
                          <span className="w-1 h-1 rounded-full bg-gray-300" />
                        </>
                      )}
                      <span>전체 {result.totalResults}개 결과</span>
                    </div>
                    {result.overallPosition <= 5 ? (
                      <p className="text-[#03C75A] font-semibold">
                        축하합니다! 상위 노출 중입니다
                      </p>
                    ) : result.overallPosition <= 10 ? (
                      <p className="text-yellow-600 font-semibold">
                        1페이지에 노출되고 있습니다
                      </p>
                    ) : (
                      <p className="text-orange-500 font-semibold">
                        순위 개선이 필요합니다
                      </p>
                    )}
                  </motion.div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto" />
                  <p className="text-gray-700 font-medium">
                    &ldquo;{result.keyword}&rdquo; VIEW 탭 검색 결과에서
                  </p>
                  <p className="text-gray-500 text-sm">
                    해당 사이트를 찾을 수 없습니다.
                    <br />
                    (전체 {result.totalResults}개 / 블로그 {result.totalBlogs}개 / 카페 {result.totalCafes}개)
                  </p>
                </motion.div>
              )}

              {result.results.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-6 pt-6 border-t border-gray-100"
                >
                  <p className="text-xs text-gray-400 mb-3 text-left">VIEW 탭 상위 결과</p>
                  <div className="space-y-2">
                    {result.results.map((item, i) => {
                      const isTarget =
                        result.overallPosition !== null &&
                        item.position === result.overallPosition;

                      const typeLabel =
                        item.type === "blog"
                          ? "블로그"
                          : item.type === "cafe"
                          ? "카페"
                          : item.type === "influencer"
                          ? "인플루언서"
                          : "기타";

                      const typeColor =
                        item.type === "blog"
                          ? "bg-green-100 text-green-700"
                          : item.type === "cafe"
                          ? "bg-blue-100 text-blue-700"
                          : item.type === "influencer"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-600";

                      return (
                        <div
                          key={i}
                          className={`flex items-center gap-3 p-3 rounded-lg text-left ${
                            isTarget
                              ? "bg-[#03C75A]/10 ring-1 ring-[#03C75A]/30"
                              : "bg-gray-50"
                          }`}
                        >
                          <span
                            className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                              isTarget
                                ? "bg-[#03C75A] text-white"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {item.position}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-gray-800 truncate">
                                {item.author}
                              </p>
                              <span
                                className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-full font-medium ${typeColor}`}
                              >
                                {typeLabel}
                              </span>
                              {(item.type === "blog" || item.type === "cafe") && item.typeRank && (
                                <span className="flex-shrink-0 text-[10px] text-gray-400">
                                  {item.type === "cafe" ? "카페" : "블로그"} {item.typeRank}위
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 truncate">
                              {item.snippet}
                            </p>
                          </div>
                          {item.postUrl && (
                            <a
                              href={item.postUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-gray-300 hover:text-gray-500" />
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition-colors mt-4 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                다시 검색하기
              </motion.button>
            </div>
          </motion.div>
        )}

        {bulkResult && (
          <motion.div
            key="bulk-result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="glass-strong rounded-2xl p-6 sm:p-8"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center">
                <p className="text-gray-500 text-sm mb-1">
                  &ldquo;{bulkResult.keyword}&rdquo; VIEW 탭 다량 조회 결과
                </p>
                <p className="text-xs text-gray-400">
                  전체 {bulkResult.totalResults}개 결과 / 블로그 {bulkResult.totalBlogs}개 / 카페 {bulkResult.totalCafes}개
                </p>
              </div>

              {/* Summary stats */}
              <div className="flex justify-center gap-6 text-sm">
                <div className="text-center">
                  <p className="text-2xl font-bold text-[#03C75A]">
                    {bulkResult.urlResults.filter((r) => r.overallPosition !== null).length}
                  </p>
                  <p className="text-xs text-gray-400">노출</p>
                </div>
                <div className="w-px bg-gray-200" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-300">
                    {bulkResult.urlResults.filter((r) => r.overallPosition === null).length}
                  </p>
                  <p className="text-xs text-gray-400">미노출</p>
                </div>
              </div>

              {/* URL Results list */}
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-3 py-2 text-xs text-gray-400 font-medium">
                  <span className="w-12 text-center">순위</span>
                  <span className="flex-1">URL</span>
                  <span className="w-16 text-center">유형</span>
                </div>

                {bulkResult.urlResults.map((item, i) => {
                  const found = item.overallPosition !== null;
                  const typeColor =
                    item.targetType === "blog"
                      ? "bg-green-100 text-green-700"
                      : item.targetType === "cafe"
                      ? "bg-blue-100 text-blue-700"
                      : item.targetType === "influencer"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-600";

                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        found ? "bg-white border border-gray-100" : "bg-gray-50"
                      }`}
                    >
                      <span
                        className={`w-12 text-center flex-shrink-0 font-bold text-lg ${
                          found
                            ? item.overallPosition! <= 5
                              ? "text-[#03C75A]"
                              : item.overallPosition! <= 10
                              ? "text-yellow-500"
                              : "text-gray-700"
                            : "text-gray-300"
                        }`}
                      >
                        {found ? `${item.overallPosition}위` : "-"}
                      </span>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 truncate font-mono">
                          {item.blogUrl}
                        </p>
                        {found && item.author && (
                          <p className="text-xs text-gray-400 truncate">{item.author}</p>
                        )}
                      </div>

                      {found ? (
                        <span
                          className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-full font-medium ${typeColor}`}
                        >
                          {item.targetTypeLabel}
                        </span>
                      ) : (
                        <span className="flex-shrink-0 text-[10px] text-gray-300">
                          미노출
                        </span>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Reset button */}
              <div className="text-center">
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  다시 검색하기
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
