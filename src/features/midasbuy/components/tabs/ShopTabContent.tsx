import { useNavigate } from "@/lib/source-navigation";
import { useToast } from "@/lib/source-toast";
import { useResponsive } from "@/features/midasbuy/hooks/use-mobile";
import { useTranslation } from "react-i18next";
import { useRef, useCallback } from "react";

import AutoScrollableRow, { AutoScrollableRowRef } from "@/features/midasbuy/components/AutoScrollableRow";
import GameCardBadge from "@/features/midasbuy/components/GameCardBadge";
import bgmiGameIconAsset from "@/features/midasbuy/assets/bgmi-game-icon.png.asset.json";
const bgmiGameIcon = bgmiGameIconAsset.url;
import freeFireGameIconAsset from "@/features/midasbuy/assets/free-fire-game-icon.png.asset.json";
const freeFireGameIcon = freeFireGameIconAsset.url;
import robloxGameIconAsset from "@/features/midasbuy/assets/roblox-game-icon.png.asset.json";
const robloxGameIcon = robloxGameIconAsset.url;
import valorantGameIconAsset from "@/features/midasbuy/assets/valorant-game-icon.png.asset.json";
const valorantGameIcon = valorantGameIconAsset.url;
import PromotionCarouselBanner from "@/features/midasbuy/components/PromotionCarouselBanner";
const allGames = [
  {
    id: "pubg-001",
    name: "PUBG MOBILE",
    image: "/__l5e/assets-v1/2bb408ef-45f6-49ee-a89c-ae4de26ca0da/1ebc2015-cced-4512-97ef-41ea5b45cbb3.png",
    tag: "EXTRA DISCOUNT",
    tagColor: "bg-yellow-500",
    icon: "like" as const,
    variant: "orange" as const,
    badgeImage: "/__l5e/assets-v1/ab397631-db19-422f-b5ce-86ca9336c935/extra-discount-badge.png"
  },
  {
    id: "bgmi-001",
    name: "BGMI",
    image: bgmiGameIcon,
    tag: "EXTRA BONUS",
    tagColor: "bg-blue-500",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png"
  },
  {
    id: "free-fire-001",
    name: "FREE FIRE",
    image: freeFireGameIcon,
    tag: "EXTRA BONUS",
    tagColor: "bg-red-500",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png"
  },
  {
    id: "roblox-015",
    name: "ROBLOX",
    image: robloxGameIcon,
    tag: "EXTRA DISCOUNT",
    tagColor: "bg-green-500",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/ab397631-db19-422f-b5ce-86ca9336c935/extra-discount-badge.png"
  },
  {
    id: "valorant-001",
    name: "VALORANT POINTS",
    image: valorantGameIcon,
    tag: "EXTRA BONUS",
    tagColor: "bg-red-600",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png"
  },
  {
    id: "honor-001",
    name: "HONOR OF KINGS",
    image: "/__l5e/assets-v1/c45bc491-777c-4e91-ba12-4d72a1133c1a/856ab158-628e-4ea5-bc2a-cbef604d4450.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-orange-500",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png",
    link: "https://www.midasbuy.com.pk/midasbuy/pk/buy/hok"
  },
  {
    id: "delta-002",
    name: "DELTA FORCE",
    image: "/__l5e/assets-v1/5073e737-b4fe-40d4-a737-cd0a6022dd34/2fea52fa-bb64-449a-a621-4676c8ca5893.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-green-500",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png",
    link: "https://www.midasbuy.com.pk/midasbuy/pk/buy/dfm"
  },
  {
    id: "warpath-004",
    name: "DRAGONHEIR: SILENT GODS",
    image: "/__l5e/assets-v1/6699eee8-c6c8-4e03-aba4-78a3fa26a9bb/6e36d4af-addb-4da8-8c62-7f707ea5352c.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-red-500",
    icon: "fire" as const,
    variant: "green" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png",
    link: "https://www.midasbuy.com.pk/midasbuy/pk/buy/dragonheir-silent-gods?from=self.midasbuy_saas"
  },
  {
    id: "assasin-007",
    name: "UNDAWN",
    image: "/__l5e/assets-v1/3ec446fd-1e2f-4e07-87a6-25c6e7309dfc/5b12ff1d-7fe9-4289-960b-9473171ba2db.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-green-600",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png",
    link: "https://www.midasbuy.com.pk/midasbuy/pk/buy/undawngl"
  },
  {
    id: "pubg-008",
    name: "ARENA BREAKOUT",
    image: "/__l5e/assets-v1/0db4e6e5-ff2c-41a6-8760-ea31a7f5e00c/65f01d50-4fcd-42e6-b557-d74154b5fc40.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-indigo-500",
    icon: "fire" as const,
    variant: "red" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png",
    link: "https://www.midasbuy.com.pk/midasbuy/pk/buy/uamo#/pages/shop/currency"
  },
  {
    id: "huang-010",
    name: "HUANG",
    image: "/__l5e/assets-v1/ff13f639-76f3-459b-acbd-dd32a16a8c4d/902150dc-2450-4a9d-9038-9af359a67315.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-blue-400",
    icon: "fire" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png"
  },
  {
    id: "air-command-011",
    name: "AIR COMMAND",
    image: "/__l5e/assets-v1/0a0ef1eb-27bc-485e-8ca8-a842ad121fdf/b5182d46-5cf8-490f-b0c2-35d4566044a6.png",
    tag: "EXTRA BONUS",
    tagColor: "bg-amber-600",
    icon: "fire" as const,
    badgeImage: "/__l5e/assets-v1/5a26fa02-f287-43e4-8f29-23b5ce1e3e05/extra-bonus-badge.png"
  },
  {
    id: "nba-live-013",
    name: "NBA INFINITE",
    image: "/__l5e/assets-v1/3fc6f855-e860-4b13-8ef8-0148fb392098/ff4286e3-719a-4084-a7b0-05a04b251171.png",
    tag: "",
    tagColor: "bg-blue-500",
    icon: "fire" as const,
    hideBadge: true,
    link: "https://www.midasbuy.com.pk/midasbuy/pk/buy/nba?from=self.midasbuy_saas"
  }
];

// Single-game store: only the PUBG Mobile card is shown
const popularGames = allGames.filter((g) => g.name === "PUBG MOBILE");

interface ShopTabContentProps {
  onTabChange?: (tab: "purchase") => void;
}

const ShopTabContent = ({ onTabChange }: ShopTabContentProps) => {
  const { isMobile } = useResponsive();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  // Refs for synchronized scrolling
  const row1Ref = useRef<AutoScrollableRowRef>(null);
  const row2Ref = useRef<AutoScrollableRowRef>(null);

  // Synchronized scroll handlers
  const handleRow1Scroll = useCallback((scrollLeft: number, maxScroll: number) => {
    if (row2Ref.current) {
      const row2MaxScroll = row2Ref.current.getMaxScroll();
      const scrollRatio = maxScroll > 0 ? scrollLeft / maxScroll : 0;
      row2Ref.current.scrollTo(scrollRatio * row2MaxScroll);
    }
  }, []);

  const handleRow2Scroll = useCallback((scrollLeft: number, maxScroll: number) => {
    if (row1Ref.current) {
      const row1MaxScroll = row1Ref.current.getMaxScroll();
      const scrollRatio = maxScroll > 0 ? scrollLeft / maxScroll : 0;
      row1Ref.current.scrollTo(scrollRatio * row1MaxScroll);
    }
  }, []);

  const handleGameClick = (game: typeof popularGames[0]) => {
    if (game.name === "PUBG MOBILE") {
      onTabChange?.("purchase");
    } else if (game.link) {
      window.location.href = game.link;
    } else {
      toast({
        title: t('shopTab.gameSelected', '{{name}} Selected', { name: game.name }),
        description: t('shopTab.notAvailableYet', 'This product is not available yet. Coming soon!'),
        variant: "default",
      });
    }
  };

  return (
    <div className="py-6 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Promotional Banner Carousel - Same as Purchase tab */}
        <PromotionCarouselBanner className="mb-6" />
        
        <div className="mb-6 mt-[8%]">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl text-white font-bold uppercase">{t('shopTab.popularGames', 'POPULAR GAMES')}</h2>
          </div>
          
          {/* Mobile Layout - Two horizontal scrollable rows with synchronized scroll */}
          {isMobile ? (
            <div className="space-y-4">
              <AutoScrollableRow 
                ref={row1Ref}
                games={popularGames.slice(0, 6)}
                onGameClick={(game) => handleGameClick(popularGames.find(item => item.id === game.id)!)}
                autoScrollSpeed={20}
                onScroll={handleRow1Scroll}
              />
              
              <AutoScrollableRow 
                ref={row2Ref}
                games={popularGames.slice(6, 12)}
                onGameClick={(game) => handleGameClick(popularGames.find(item => item.id === game.id)!)}
                autoScrollSpeed={25}
                onScroll={handleRow2Scroll}
              />
            </div>
          ) : (
            /* Desktop Layout - Grid with same badge style as mobile */
            <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {popularGames.slice(0, 8).map((game) => (
                  <div 
                    key={game.id} 
                    className="flex flex-col items-center cursor-pointer group"
                    onClick={() => handleGameClick(game)}
                  >
                    {/* Image Container - shifted 2% right for PC */}
                    <div className="relative w-full overflow-visible pl-[2%]" style={{ paddingBottom: '8px' }}>
                      <img 
                        src={game.image} 
                        alt={game.name} 
                        className="w-full aspect-square object-cover rounded-[1.2rem] rounded-br-[2rem] rounded-tl-[2rem] transition-transform group-hover:scale-105"
                        style={{
                          boxShadow: '0 8px 25px -6px rgba(0, 0, 0, 0.5)'
                        }}
                      />
                      {/* Custom Badge - narrower and thinner for desktop */}
                      {!game.hideBadge && (
                        <GameCardBadge text={game.tag} size="slim" icon={game.icon || 'like'} variant={game.variant || (game.icon === 'fire' ? 'red' : 'orange')} badgeImage={game.badgeImage} isDesktop={true} />
                      )}
                    </div>
                    {/* Game Name below the card */}
                    <h3 className="text-white text-xs font-black text-center mt-3 uppercase tracking-wide">{game.name}</h3>
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                {popularGames.slice(8, 13).map((game) => (
                  <div 
                    key={game.id} 
                    className="flex flex-col items-center cursor-pointer group"
                    onClick={() => handleGameClick(game)}
                  >
                    {/* Image Container - shifted 2% right for PC */}
                    <div className="relative w-full overflow-visible pl-[2%]" style={{ paddingBottom: '8px' }}>
                      <img 
                        src={game.image} 
                        alt={game.name} 
                        className="w-full aspect-square object-cover rounded-[1.2rem] rounded-br-[2rem] rounded-tl-[2rem] transition-transform group-hover:scale-105"
                        style={{
                          boxShadow: '0 8px 25px -6px rgba(0, 0, 0, 0.5)'
                        }}
                      />
                      {/* Custom Badge - narrower and thinner for desktop */}
                      {!game.hideBadge && (
                        <GameCardBadge text={game.tag} size="slim" icon={game.icon || 'like'} variant={game.variant || (game.icon === 'fire' ? 'red' : 'orange')} badgeImage={game.badgeImage} isDesktop={true} />
                      )}
                    </div>
                    {/* Game Name below the card */}
                    <h3 className="text-white text-xs font-black text-center mt-3 uppercase tracking-wide">{game.name}</h3>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopTabContent;
