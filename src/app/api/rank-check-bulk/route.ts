import { NextRequest, NextResponse } from "next/server";
import { scrapeNaverView, parseTarget, matchTarget } from "@/lib/naver-scraper";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keyword, blogUrls } = body;

    if (!keyword || !Array.isArray(blogUrls) || blogUrls.length === 0) {
      return NextResponse.json(
        { error: "keyword와 URL 목록이 필요합니다." },
        { status: 400 }
      );
    }

    if (blogUrls.length > 50) {
      return NextResponse.json(
        { error: "최대 50개의 URL까지 조회할 수 있습니다." },
        { status: 400 }
      );
    }

    const results = await scrapeNaverView(keyword);

    const urlResults = blogUrls
      .map((url: string) => url.trim())
      .filter((url: string) => url.length > 0)
      .map((url: string) => {
        const target = parseTarget(url);
        const match = matchTarget(results, target);
        const foundType = match?.type ?? "other";
        const typeLabel =
          foundType === "blog" ? "블로그" :
          foundType === "cafe" ? "카페" :
          foundType === "influencer" ? "인플루언서" : "사이트";

        return {
          blogUrl: url,
          rank: match?.typeRank ?? null,
          overallPosition: match?.position ?? null,
          targetType: foundType,
          targetTypeLabel: typeLabel,
          author: match?.author ?? "",
          snippet: match?.snippet ?? "",
        };
      });

    const blogCount = results.filter((r) => r.type === "blog").length;
    const cafeCount = results.filter((r) => r.type === "cafe").length;

    return NextResponse.json({
      keyword,
      totalResults: results.length,
      totalBlogs: blogCount,
      totalCafes: cafeCount,
      topResults: results.slice(0, 10).map((r) => ({
        position: r.position,
        type: r.type,
        typeRank: r.typeRank,
        username: r.username,
        postUrl: r.postUrl,
        linkDomain: r.linkDomain,
        author: r.author,
        snippet: r.snippet,
      })),
      urlResults,
    });
  } catch (error) {
    console.error("Bulk rank check error:", error);
    return NextResponse.json(
      { error: "다량 순위 확인 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
