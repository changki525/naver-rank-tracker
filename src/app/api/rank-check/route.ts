import { NextRequest, NextResponse } from "next/server";
import { scrapeNaverView, parseTarget, matchTarget } from "@/lib/naver-scraper";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keyword, blogUrl } = body;

    if (!keyword || !blogUrl) {
      return NextResponse.json(
        { error: "keyword와 URL이 필요합니다." },
        { status: 400 }
      );
    }

    const target = parseTarget(blogUrl);
    const results = await scrapeNaverView(keyword);
    const targetResult = matchTarget(results, target);

    const blogCount = results.filter((r) => r.type === "blog").length;
    const cafeCount = results.filter((r) => r.type === "cafe").length;

    const foundType = targetResult?.type ?? "other";
    const typeLabel =
      foundType === "blog" ? "블로그" :
      foundType === "cafe" ? "카페" :
      foundType === "influencer" ? "인플루언서" : "사이트";

    return NextResponse.json({
      rank: targetResult?.typeRank ?? null,
      overallPosition: targetResult?.position ?? null,
      targetType: foundType,
      targetTypeLabel: typeLabel,
      keyword,
      blogUrl,
      totalResults: results.length,
      totalBlogs: blogCount,
      totalCafes: cafeCount,
      results: results.slice(0, 10).map((r) => ({
        position: r.position,
        type: r.type,
        typeRank: r.typeRank,
        username: r.username,
        postUrl: r.postUrl,
        linkDomain: r.linkDomain,
        author: r.author,
        snippet: r.snippet,
      })),
    });
  } catch (error) {
    console.error("Rank check error:", error);
    return NextResponse.json(
      { error: "순위 확인 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
